import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/schemas/auth.schema";
import { getApiErrorMessage } from "@/services/api/axios";
import { authService } from "@/services/auth.service";
import { toast } from "sonner";

export function ForgotPasswordForm() {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    try {
      await authService.forgotPassword(values.email);
      // Never reveal whether the email exists in the system
      setIsSubmitted(true);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to send reset link."));
    }
  };

  if (isSubmitted) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto flex size-12 items-center justify-center bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="size-6" />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          If an account exists for that email address, we&apos;ve sent
          instructions to reset your password.
        </p>
        <Link
          to="/login"
          className="inline-block text-xs font-bold text-primary hover:text-primary-hover"
        >
          Back to Login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div>
        <label htmlFor="forgot-email" className="sr-only">
          Email Address
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="forgot-email"
            type="email"
            autoComplete="email"
            placeholder="Email Address"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
            className="h-11 w-full border border-input bg-surface-subtle pl-9.5 pr-3 text-base text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:bg-background focus:outline-none aria-invalid:border-destructive sm:h-10 sm:text-sm"
          />
        </div>
        {errors.email && (
          <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-11 w-full rounded-none bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:h-10"
      >
        <span>{isSubmitting ? "Sending..." : "Send Reset Link"}</span>
        <ArrowRight className="size-4" />
      </Button>

      <div className="pt-1 text-center">
        <Link
          to="/login"
          className="text-xs font-bold text-primary hover:text-primary-hover"
        >
          Back to Login
        </Link>
      </div>
    </form>
  );
}
