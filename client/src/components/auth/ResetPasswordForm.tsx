import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, EyeOff, Lock } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "@/schemas/auth.schema";
import { getApiErrorMessage } from "@/services/api/axios";
import { authService } from "@/services/auth.service";

export function ResetPasswordForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    const token = searchParams.get("token")?.trim();
    if (!token) {
      toast.error("Missing reset token. Please use the link from your email.");
      return;
    }
    try {
      await authService.resetPassword(token, values.password);
      toast.success("Password updated successfully. Please sign in.");
      navigate("/login");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not reset password."));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div>
        <label htmlFor="reset-password" className="sr-only">
          New Password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="reset-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="New Password"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
            className="h-11 w-full border border-input bg-surface-subtle pl-9.5 pr-10 text-base text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:bg-background focus:outline-none aria-invalid:border-destructive sm:h-10 sm:text-sm"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="mt-1 text-xs text-destructive">
            {errors.password.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="reset-confirm-password" className="sr-only">
          Confirm Password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="reset-confirm-password"
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Confirm Password"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register("confirmPassword")}
            className="h-11 w-full border border-input bg-surface-subtle pl-9.5 pr-10 text-base text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:bg-background focus:outline-none aria-invalid:border-destructive sm:h-10 sm:text-sm"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            aria-label={
              showConfirmPassword
                ? "Hide confirm password"
                : "Show confirm password"
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showConfirmPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="mt-1 text-xs text-destructive">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-11 w-full rounded-none bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:h-10"
      >
        <span>{isSubmitting ? "Updating..." : "Reset Password"}</span>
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
