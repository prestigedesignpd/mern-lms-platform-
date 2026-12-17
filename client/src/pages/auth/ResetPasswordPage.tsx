import authResetIllustration from "@/assets/illustrations/auth-reset-password.svg";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { AuthLayout } from "@/layouts/AuthLayout";

export function ResetPasswordPage() {
  return (
    <AuthLayout
      illustrationSrc={authResetIllustration}
      illustrationAlt="Security shield and padlock for password reset"
      title="Reset Password"
      subtitle="Enter your new password below."
    >
      <ResetPasswordForm />
    </AuthLayout>
  );
}
