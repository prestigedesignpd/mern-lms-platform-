export function buildEnrollmentEmail(name: string, courseTitle: string) {
  return {
    subject: `Enrollment Confirmed: ${courseTitle}`,
    html: `<p>Hi ${name},</p><p>You are now enrolled in <strong>${courseTitle}</strong>. Start learning anytime from your dashboard.</p>`,
  };
}
