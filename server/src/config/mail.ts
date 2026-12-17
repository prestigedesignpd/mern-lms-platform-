import nodemailer, { type Transporter } from "nodemailer";

import { env } from "./env";

let transporter: Transporter | null = null;

export function getMailTransporter(): Transporter | null {
  if (
    !env.EMAIL_USER ||
    !env.EMAIL_PASS ||
    env.EMAIL_USER === "your_email" ||
    env.EMAIL_PASS === "your_email_app_password"
  ) {
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASS.replace(/\s+/g, ""),
      },
    });
  }

  return transporter;
}
