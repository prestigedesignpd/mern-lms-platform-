import { Course } from "../models/Course.model";
import { Notification } from "../models/Notification.model";
import { Payment } from "../models/Payment.model";
import { Settings } from "../models/Settings.model";
import { Withdrawal } from "../models/Withdrawal.model";
import { ApiError } from "../utils/ApiError";
import { generateRandomToken } from "../utils/generateToken";

export const withdrawalService = {
  async getEducatorWithdrawals(educatorId: string) {
    const [items, settings, educatorCourses, withdrawals] = await Promise.all([
      Withdrawal.find({ educator: educatorId }).sort({ createdAt: -1 }),
      Settings.findOne({ key: "platform" }),
      Course.find({ instructor: educatorId }).select("_id"),
      Withdrawal.find({
        educator: educatorId,
        status: { $in: ["pending", "processing", "completed"] },
      }),
    ]);

    const courseIds = educatorCourses.map((c) => c._id);
    const payments = await Payment.find({
      course: { $in: courseIds },
      status: "success",
    });

    const commissionRate =
      (settings?.payments.commissionRatePercent ?? 15) / 100;
    const grossEarnings = payments.reduce(
      (sum, p) => sum + p.amountMinor / 100,
      0
    );
    const netEarnings = grossEarnings * (1 - commissionRate);
    const reservedAmount = withdrawals.reduce((sum, w) => sum + w.amount, 0);
    const availableBalance = Math.max(
      0,
      Number((netEarnings - reservedAmount).toFixed(2))
    );

    return {
      items,
      availableBalance,
      minimumWithdrawalAmount: settings?.payments.minimumWithdrawalAmount ?? 50,
    };
  },

  async requestWithdrawal(
    educatorId: string,
    payload: {
      amount: number;
      method: "bank_transfer" | "paypal";
      accountDetails: string;
    }
  ) {
    const { availableBalance, minimumWithdrawalAmount } =
      await this.getEducatorWithdrawals(educatorId);

    if (payload.amount < minimumWithdrawalAmount) {
      throw new ApiError(
        400,
        `Minimum withdrawal amount is $${minimumWithdrawalAmount}.`
      );
    }

    if (payload.amount > availableBalance) {
      throw new ApiError(
        400,
        `Insufficient available balance ($${availableBalance.toFixed(2)}).`
      );
    }

    const reference = `WD-${generateRandomToken(4).toUpperCase()}`;
    const withdrawal = await Withdrawal.create({
      educator: educatorId,
      reference,
      amount: payload.amount,
      method: payload.method,
      accountDetails: payload.accountDetails,
      status: "pending",
    });

    await Notification.create({
      audience: "admin",
      category: "financial",
      title: "New Withdrawal Request",
      message: `Educator requested a withdrawal of $${payload.amount.toFixed(2)} (${reference}).`,
    });

    return withdrawal;
  },
};
