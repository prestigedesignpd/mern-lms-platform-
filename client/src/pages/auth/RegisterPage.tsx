import authRegisterIllustration from "@/assets/illustrations/auth-register.svg";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { AuthLayout } from "@/layouts/AuthLayout";

export function RegisterPage() {
  return (
    <AuthLayout
      illustrationSrc={authRegisterIllustration}
      illustrationAlt="Learner sitting on books with laptop"
      title="Create Account"
      subtitle="Join our learning community"
    >
      <RegisterForm />
    </AuthLayout>
  );
}
