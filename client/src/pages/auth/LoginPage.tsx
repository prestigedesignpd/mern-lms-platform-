import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { LoginForm } from "@/components/auth/LoginForm";
import { AuthLayout } from "@/layouts/AuthLayout";

export function LoginPage() {
  return (
    <AuthLayout
      illustrationSrc={heroLearningIllustration}
      illustrationAlt="Learner studying online with laptop"
      title="Welcome Back!"
      subtitle="Sign in to continue learning"
    >
      <LoginForm />
    </AuthLayout>
  );
}
