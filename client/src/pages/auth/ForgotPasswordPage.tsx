import authForgotIllustration from "@/assets/illustrations/auth-forgot-password.svg";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { AuthLayout } from "@/layouts/AuthLayout";

export function ForgotPasswordPage() {
  return (
    <AuthLayout
      illustrationSrc={authForgotIllustration}
      illustrationAlt="Padlock and golden key for password recovery"
      title="Forgot Password?"
      subtitle="No worries! Enter your email and we'll send you a reset link."
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
