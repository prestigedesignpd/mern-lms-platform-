import crypto from "node:crypto";

import { Certificate, type ICertificate } from "../models/Certificate.model";
import { Course } from "../models/Course.model";
import { Enrollment } from "../models/Enrollment.model";
import { Notification } from "../models/Notification.model";
import { Progress } from "../models/Progress.model";
import { logger } from "../utils/logger";

export function generateCertificateCode(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `LMS-CERT-${year}-${suffix}`;
}

/**
 * Idempotently issues a completion certificate when a student reaches 100% progress
 * or has a completed enrollment.
 */
export async function issueCertificateIfEligible(
  studentId: string,
  courseId: string
): Promise<ICertificate | null> {
  const existing = await Certificate.findOne({
    student: studentId,
    course: courseId,
  });
  if (existing) {
    return existing;
  }

  const [enrollment, progress, course] = await Promise.all([
    Enrollment.findOne({ student: studentId, course: courseId }),
    Progress.findOne({ student: studentId, course: courseId }),
    Course.findById(courseId).select("title"),
  ]);

  if (!enrollment || !course) {
    return null;
  }

  const isCompleted =
    enrollment.status === "completed" || (progress?.progressPercent ?? 0) >= 100;
  if (!isCompleted) {
    return null;
  }

  if (enrollment.status !== "completed") {
    enrollment.status = "completed";
    enrollment.completedAt = new Date();
    await enrollment.save();
  }

  const certificate = await Certificate.create({
    certificateCode: generateCertificateCode(),
    student: studentId,
    course: courseId,
    issuedAt: new Date(),
  });

  await Notification.create({
    recipient: studentId,
    audience: "user",
    category: "user_activity",
    title: "Certificate Ready",
    message: `Congratulations! Your certificate for "${course.title}" (${certificate.certificateCode}) has been issued.`,
  });

  logger.info(
    {
      studentId,
      courseId,
      certificateCode: certificate.certificateCode,
    },
    "Auto-issued course completion certificate"
  );

  return certificate;
}

/**
 * Background reconciliation job: finds all completed enrollments lacking
 * a Certificate document and generates them automatically.
 */
export async function syncMissingCertificatesJob(): Promise<number> {
  const completedEnrollments = await Enrollment.find({
    status: "completed",
  }).select("student course");

  let issuedCount = 0;
  for (const enrollment of completedEnrollments) {
    const existing = await Certificate.exists({
      student: enrollment.student,
      course: enrollment.course,
    });
    if (!existing) {
      const created = await issueCertificateIfEligible(
        enrollment.student.toString(),
        enrollment.course.toString()
      );
      if (created) issuedCount += 1;
    }
  }

  logger.info(
    { checked: completedEnrollments.length, issuedCount },
    "Certificate sync job finished"
  );
  return issuedCount;
}

export function startCertificateJobScheduler(
  intervalMs = 15 * 60 * 1000
): NodeJS.Timeout {
  const timer = setInterval(() => {
    void syncMissingCertificatesJob().catch((err) => {
      logger.error({ err }, "Certificate sync job failed");
    });
  }, intervalMs);

  timer.unref();
  return timer;
}
