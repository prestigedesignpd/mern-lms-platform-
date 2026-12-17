import { connectDatabase, disconnectDatabase } from "../server/src/config/database";
import { env } from "../server/src/config/env";
import { ROLES } from "../server/src/constants/roles";
import { User } from "../server/src/models/User.model";
import { logger } from "../server/src/utils/logger";
import { hashPassword } from "../server/src/utils/password";

async function createAdmin(): Promise<void> {
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD must be set in server/.env."
    );
  }

  const email = env.ADMIN_EMAIL.trim().toLowerCase();
  const password = env.ADMIN_PASSWORD;
  const name = env.ADMIN_NAME;

  await connectDatabase();

  const passwordHash = await hashPassword(password);
  const existing = await User.findOne({ email });
  if (existing) {
    existing.name = name;
    existing.role = ROLES.ADMIN;
    existing.status = "active";
    existing.isVerified = true;
    existing.passwordHash = passwordHash;
    await existing.save();
    logger.info(`[ADMIN] Synced admin account from .env: ${email}`);
    return;
  }

  await User.create({
    name,
    email,
    passwordHash,
    role: ROLES.ADMIN,
    status: "active",
    isVerified: true,
  });

  logger.info(`[ADMIN] Created admin account from .env: ${email}`);
}

createAdmin()
  .catch((err) => {
    logger.error({ err }, "[ADMIN] Failed to create admin");
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
