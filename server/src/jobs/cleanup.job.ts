import { Payment } from "../models/Payment.model";
import { logger } from "../utils/logger";

export async function cleanupStalePendingPaymentsJob(): Promise<number> {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const result = await Payment.updateMany(
    { status: "pending", createdAt: { $lt: cutoff } },
    { $set: { status: "failed" } }
  );
  logger.info(
    { updated: result.modifiedCount },
    "Cleaned up stale pending payments"
  );
  return result.modifiedCount;
}
