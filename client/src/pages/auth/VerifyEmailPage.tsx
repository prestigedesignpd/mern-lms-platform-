import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import authVerifyEmailIllustration from "@/assets/illustrations/auth-verify-email.svg";
import { Button } from "@/components/ui/button";
import { AuthLayout } from "@/layouts/AuthLayout";
import { getApiErrorMessage } from "@/services/api/axios";
import { authService } from "@/services/auth.service";

interface VerifyLocationState {
  email?: string;
}

export function VerifyEmailPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token")?.trim();
  const state = (location.state as VerifyLocationState | null) ?? null;

  const [isVerifying, setIsVerifying] = useState(Boolean(token));
  const [isVerified, setIsVerified] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;

    authService
      .verifyEmail(token)
      .then(() => {
        if (active) {
          setIsVerified(true);
          toast.success("Email verified! You can now sign in.");
        }
      })
      .catch((error) => {
        if (active) {
          const message = getApiErrorMessage(
            error,
            "Invalid or expired verification link."
          );
          setVerifyError(message);
          toast.error(message);
        }
      })
      .finally(() => {
        if (active) setIsVerifying(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const handleResend = async () => {
    setIsResending(true);
    await new Promise((resolve) => setTimeout(resolve, 400));
    setIsResending(false);
    toast.success("Verification email resent. Please check your inbox.");
  };

  if (token) {
    return (
      <AuthLayout
        illustrationSrc={authVerifyEmailIllustration}
        illustrationAlt="Envelope with verification check"
        title={
          isVerifying
            ? "Verifying Email..."
            : isVerified
              ? "Email Verified"
              : "Verification Failed"
        }
        subtitle={
          isVerifying
            ? "Please wait while we confirm your verification token."
            : isVerified
              ? "Your email address is now confirmed."
              : verifyError ?? "Please request a new verification email."
        }
      >
        <div className="space-y-5 text-center">
          {isVerified && (
            <div className="mx-auto flex size-12 items-center justify-center bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="size-6" />
            </div>
          )}

          <Button
            render={<Link to="/login" />}
            disabled={isVerifying}
            className="h-11 w-full rounded-none bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:h-10"
          >
            Go to Login
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      illustrationSrc={authVerifyEmailIllustration}
      illustrationAlt="Envelope with verification check"
      title="Verify Your Email"
      subtitle={
        state?.email
          ? `We've sent a verification link to ${state.email}.`
          : "We've sent a verification link to your email address."
      }
    >
      <div className="space-y-5 text-center">
        <p className="text-sm leading-relaxed text-muted-foreground">
          Please check your inbox and click the link to verify your account.
        </p>

        <Button
          render={<a href="mailto:" />}
          className="h-11 w-full rounded-none bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:h-10"
        >
          Open Email App
        </Button>

        <div className="space-y-1 pt-1 text-xs">
          <p className="text-muted-foreground">Didn&apos;t receive the email?</p>
          <button
            type="button"
            disabled={isResending}
            onClick={handleResend}
            className="font-bold text-primary hover:text-primary-hover disabled:opacity-50"
          >
            {isResending ? "Resending..." : "Resend Email"}
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}
