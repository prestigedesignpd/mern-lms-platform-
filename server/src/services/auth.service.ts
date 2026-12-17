import { env } from "../config/env";
import { MESSAGES } from "../constants/messages";
import { User, type IUser } from "../models/User.model";
import type { AuthenticatedUser } from "../types/auth.types";
import { ApiError } from "../utils/ApiError";
import {
  buildResetPasswordEmail,
  buildWelcomeEmail,
} from "../utils/emailTemplates";
import {
  generateRandomToken,
  hashToken,
  signAuthToken,
} from "../utils/generateToken";
import { logger } from "../utils/logger";
import { comparePassword, hashPassword } from "../utils/password";
import { emailService } from "./email.service";

function toPublicUser(user: IUser): AuthenticatedUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    isVerified: user.isVerified,
    ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
  };
}

export const authService = {
  async register(input: {
    name: string;
    email: string;
    password: string;
    role: "student" | "educator";
  }) {
    const existing = await User.findOne({ email: input.email });
    if (existing) {
      throw new ApiError(409, "An account with this email already exists.");
    }

    const passwordHash = await hashPassword(input.password);
    const rawVerificationToken = generateRandomToken();

    const user = await User.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
      isVerified: false,
      verificationTokenHash: hashToken(rawVerificationToken),
      verificationTokenExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const token = signAuthToken({ sub: user._id.toString(), role: user.role });

    const verifyUrl = `${env.CLIENT_URL}/verify-email?token=${encodeURIComponent(rawVerificationToken)}`;
    const welcomeMail = buildWelcomeEmail(user.name, verifyUrl);
    void emailService
      .sendEmail(user.email, welcomeMail.subject, welcomeMail.html)
      .catch((err) => {
        logger.error({ err, userId: user._id.toString() }, "Failed to send verification email");
      });

    logger.info(
      { userId: user._id.toString(), role: user.role },
      "Registered new user"
    );

    return {
      user: toPublicUser(user),
      token,
    };
  },

  async login(input: { email: string; password: string }) {
    const user = await User.findOne({ email: input.email }).select(
      "+passwordHash"
    );
    if (!user) {
      throw new ApiError(401, "Invalid email or password.");
    }

    if (user.status === "suspended") {
      throw new ApiError(403, MESSAGES.AUTH.ACCOUNT_SUSPENDED);
    }

    const matches = await comparePassword(input.password, user.passwordHash);
    if (!matches) {
      throw new ApiError(401, "Invalid email or password.");
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signAuthToken({ sub: user._id.toString(), role: user.role });
    return {
      user: toPublicUser(user),
      token,
    };
  },

  async verifyEmail(rawToken: string) {
    const tokenHash = hashToken(rawToken);
    const user = await User.findOne({
      verificationTokenHash: tokenHash,
      verificationTokenExpires: { $gt: new Date() },
    }).select("+verificationTokenHash +verificationTokenExpires");

    if (!user) {
      throw new ApiError(400, "Invalid or expired verification token.");
    }

    user.isVerified = true;
    user.set("verificationTokenHash", undefined);
    user.set("verificationTokenExpires", undefined);
    await user.save();

    return { message: MESSAGES.AUTH.EMAIL_VERIFIED };
  },

  async forgotPassword(email: string) {
    const user = await User.findOne({ email });
    if (user) {
      const rawToken = generateRandomToken();
      user.resetPasswordTokenHash = hashToken(rawToken);
      user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      const resetUrl = `${env.CLIENT_URL}/reset-password?token=${encodeURIComponent(rawToken)}`;
      const resetMail = buildResetPasswordEmail(resetUrl);
      void emailService
        .sendEmail(user.email, resetMail.subject, resetMail.html)
        .catch((err) => {
          logger.error({ err, userId: user._id.toString() }, "Failed to send reset email");
        });

      logger.info({ userId: user._id.toString() }, "Password reset token issued");
    }

    // Always return the same message so account existence is never leaked
    return { message: MESSAGES.AUTH.PASSWORD_RESET_SENT };
  },

  async resetPassword(rawToken: string, newPassword: string) {
    const tokenHash = hashToken(rawToken);
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    }).select("+resetPasswordTokenHash +resetPasswordExpires");

    if (!user) {
      throw new ApiError(400, "Invalid or expired password reset token.");
    }

    user.passwordHash = await hashPassword(newPassword);
    user.set("resetPasswordTokenHash", undefined);
    user.set("resetPasswordExpires", undefined);
    await user.save();

    return { message: MESSAGES.AUTH.PASSWORD_RESET_SUCCESS };
  },
};
