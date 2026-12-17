import crypto from "node:crypto";
import mongoose from "mongoose";

import { env } from "../config/env";
import { isPaystackConfigured, paystackClient } from "../config/paystack";
import { Course } from "../models/Course.model";
import { Enrollment } from "../models/Enrollment.model";
import { Notification } from "../models/Notification.model";
import { Payment } from "../models/Payment.model";
import { Settings } from "../models/Settings.model";
import { Transaction } from "../models/Transaction.model";
import { User } from "../models/User.model";
import { ApiError } from "../utils/ApiError";
import { generateRandomToken } from "../utils/generateToken";
import { logger } from "../utils/logger";

interface PaystackInitResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data: {
    status: string;
    reference: string;
    amount: number;
    currency: string;
    paid_at?: string;
  };
}

async function fulfillSuccessfulPayment(reference: string): Promise<void> {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const payment = await Payment.findOne({ reference }).session(session);
      if (!payment) {
        throw new ApiError(404, "Payment record not found.");
      }

      // Idempotency guard: already fulfilled
      if (payment.status === "success") {
        return;
      }

      const course = await Course.findById(payment.course).session(session);
      if (!course) {
        throw new ApiError(404, "Course not found.");
      }

      const settings = await Settings.findOne({ key: "platform" }).session(
        session
      );
      const commissionRate =
        (settings?.payments.commissionRatePercent ?? 15) / 100;
      const majorAmount = payment.amountMinor / 100;
      const platformFee = Number((majorAmount * commissionRate).toFixed(2));
      const educatorEarning = Number((majorAmount - platformFee).toFixed(2));

      payment.status = "success";
      payment.paidAt = new Date();
      await payment.save({ session });

      const existingEnrollment = await Enrollment.findOne({
        student: payment.student,
        course: payment.course,
      }).session(session);

      if (!existingEnrollment) {
        await Enrollment.create(
          [
            {
              student: payment.student,
              course: payment.course,
              payment: payment._id,
              status: "active",
            },
          ],
          { session }
        );

        await Course.findByIdAndUpdate(
          course._id,
          { $inc: { studentsCount: 1 } },
          { session }
        );
      }

      await Transaction.create(
        [
          {
            user: payment.student,
            type: "sale",
            reference: payment.reference,
            amount: majorAmount,
            platformFee,
            educatorEarning,
            status: "completed",
            paymentMethod: "Paystack",
          },
        ],
        { session }
      );

      await Notification.create(
        [
          {
            recipient: course.instructor,
            audience: "user",
            category: "financial",
            title: "New Course Sale",
            message: `A student enrolled in "${course.title}" ($${majorAmount.toFixed(2)}).`,
          },
        ],
        { session }
      );
    });
  } finally {
    await session.endSession();
  }
}

export const paymentService = {
  async initializePayment(studentId: string, courseId: string) {
    if (!isPaystackConfigured()) {
      throw new ApiError(
        503,
        "Paystack is not configured on the server. Set PAYSTACK_SECRET_KEY."
      );
    }

    const [student, course] = await Promise.all([
      User.findById(studentId),
      Course.findById(courseId),
    ]);

    if (!student) throw new ApiError(404, "Student account not found.");
    if (!course || course.status !== "published") {
      throw new ApiError(404, "Course not found.");
    }
    if (course.price <= 0) {
      throw new ApiError(400, "Use free enrollment for $0 courses.");
    }

    const alreadyEnrolled = await Enrollment.findOne({
      student: student._id,
      course: course._id,
    });
    if (alreadyEnrolled) {
      throw new ApiError(409, "You are already enrolled in this course.");
    }

    const reference = `LMS-${generateRandomToken(6).toUpperCase()}`;
    const amountMinor = Math.round(course.price * 100);

    await Payment.create({
      student: student._id,
      course: course._id,
      reference,
      amountMinor,
      currency: course.currency || "NGN",
      status: "pending",
      provider: "paystack",
    });

    const { data } = await paystackClient.post<PaystackInitResponse>(
      "/transaction/initialize",
      {
        email: student.email,
        amount: amountMinor,
        reference,
        callback_url: `${env.CLIENT_URL}/checkout/success?reference=${encodeURIComponent(reference)}`,
        metadata: {
          courseId: course._id.toString(),
          studentId: student._id.toString(),
        },
      }
    );

    if (!data.status) {
      throw new ApiError(502, "Failed to initialize Paystack transaction.");
    }

    return {
      authorizationUrl: data.data.authorization_url,
      accessCode: data.data.access_code,
      reference: data.data.reference,
    };
  },

  async verifyPayment(reference: string, studentId: string) {
    if (!isPaystackConfigured()) {
      throw new ApiError(503, "Paystack is not configured on the server.");
    }

    const payment = await Payment.findOne({
      reference,
      student: studentId,
    }).populate("course", "slug");

    if (!payment) {
      throw new ApiError(404, "Payment reference not found.");
    }

    if (payment.status !== "success") {
      const { data } = await paystackClient.get<PaystackVerifyResponse>(
        `/transaction/verify/${encodeURIComponent(reference)}`
      );

      if (data.status && data.data.status === "success") {
        if (data.data.amount !== payment.amountMinor) {
          throw new ApiError(400, "Verified payment amount mismatch.");
        }
        await fulfillSuccessfulPayment(reference);
      } else if (data.data.status === "failed") {
        payment.status = "failed";
        await payment.save();
      }
    }

    const updated = await Payment.findOne({ reference }).populate(
      "course",
      "slug"
    );
    const courseSlug = (updated?.course as { slug?: string } | undefined)?.slug;

    return {
      status: updated?.status ?? payment.status,
      reference,
      amount: payment.amountMinor / 100,
      currency: payment.currency,
      ...(courseSlug ? { courseSlug } : {}),
    };
  },

  verifyWebhookSignature(rawBody: Buffer | undefined, signature: string | undefined): boolean {
    if (!rawBody || !signature || !env.PAYSTACK_SECRET_KEY) {
      return false;
    }
    const expected = crypto
      .createHmac("sha512", env.PAYSTACK_SECRET_KEY)
      .update(rawBody)
      .digest("hex");

    const expectedBuf = Buffer.from(expected, "utf8");
    const sigBuf = Buffer.from(signature, "utf8");
    if (expectedBuf.length !== sigBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(expectedBuf, sigBuf);
  },

  async handleWebhook(event: {
    event?: string;
    data?: { reference?: string; amount?: number };
  }) {
    if (event.event === "charge.success" && event.data?.reference) {
      logger.info(
        { reference: event.data.reference },
        "Processing Paystack charge.success webhook"
      );
      await fulfillSuccessfulPayment(event.data.reference);
    }
    return { received: true };
  },

  async getStudentPaymentHistory(studentId: string) {
    const payments = await Payment.find({ student: studentId })
      .populate("course", "title")
      .sort({ createdAt: -1 });

    return payments.map((p) => ({
      id: p._id.toString(),
      reference: p.reference,
      courseTitle:
        (p.course as { title?: string } | undefined)?.title ?? "Course",
      amount: p.amountMinor / 100,
      currency: p.currency,
      status:
        p.status === "success"
          ? "completed"
          : p.status === "refunded"
            ? "refunded"
            : "failed",
      paidAt: (p.paidAt ?? p.createdAt).toISOString(),
    }));
  },
};
