import { env } from "../config/env";
import { getMailTransporter } from "../config/mail";
import { logger } from "../utils/logger";

export const emailService = {
  async sendEmail(to: string, subject: string, html: string): Promise<void> {
    const transporter = getMailTransporter();
    if (!transporter || !env.EMAIL_USER) {
      logger.info({ to, subject }, "Email skipped (SMTP not configured)");
      return;
    }

    await transporter.sendMail({
      from: `"LMS" <${env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
  },
};
