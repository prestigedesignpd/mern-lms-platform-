export function buildWelcomeEmail(name: string, verifyUrl: string) {
  return {
    subject: "Welcome to LMS — Verify your email",
    html: `<p>Hi ${name},</p><p>Welcome to LMS! Please verify your email by clicking <a href="${verifyUrl}">here</a>.</p>`,
  };
}
