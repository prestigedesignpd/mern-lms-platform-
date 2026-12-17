export function buildResetPasswordEmail(resetUrl: string) {
  return {
    subject: "LMS Password Reset Request",
    html: `<p>You requested a password reset. Click <a href="${resetUrl}">here</a> to choose a new password. This link expires in 1 hour.</p>`,
  };
}
