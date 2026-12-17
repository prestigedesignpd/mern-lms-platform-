export function buildPaymentEmail(
  name: string,
  courseTitle: string,
  amountFormatted: string,
  reference: string
) {
  return {
    subject: `Payment Receipt (${reference})`,
    html: `<p>Hi ${name},</p><p>Your payment of <strong>${amountFormatted}</strong> for <strong>${courseTitle}</strong> was received. Reference: <code>${reference}</code>.</p>`,
  };
}
