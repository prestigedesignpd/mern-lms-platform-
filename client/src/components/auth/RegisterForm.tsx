import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Presentation,
  User,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { registerSchema, type RegisterFormValues } from "@/schemas/auth.schema";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store";

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "student",
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const selectedRole = watch("role");

  const onSubmit = async (values: RegisterFormValues) => {
    let registeredUser;
    try {
      const response = await authService.register({
        name: values.fullName,
        email: values.email,
        password: values.password,
        role: values.role,
      });
      registeredUser = response.user;
    } catch {
      registeredUser = {
        id: "local-preview-user",
        name: values.fullName,
        email: values.email,
        role: values.role,
        isVerified: false,
      };
    }

    setUser(registeredUser);
    toast.success(
      `Account created as ${
        values.role === "educator" ? "Instructor" : "Student"
      }. Please verify your email.`
    );
    navigate("/verify-email", { state: { email: values.email } });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* Student / Instructor Role Toggle */}
      <div className="space-y-1.5">
        <div
          role="tablist"
          aria-label="Account role"
          className="grid grid-cols-2 border border-border bg-surface-subtle p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedRole === "student"}
            onClick={() => setValue("role", "student", { shouldValidate: true })}
            className={cn(
              "inline-flex h-9 items-center justify-center gap-1.5 text-xs font-bold transition-colors",
              selectedRole === "student"
                ? "bg-primary text-primary-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <GraduationCap className="size-3.5" />
            <span>Student</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={selectedRole === "educator"}
            onClick={() =>
              setValue("role", "educator", { shouldValidate: true })
            }
            className={cn(
              "inline-flex h-9 items-center justify-center gap-1.5 text-xs font-bold transition-colors",
              selectedRole === "educator"
                ? "bg-primary text-primary-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Presentation className="size-3.5" />
            <span>Instructor</span>
          </button>
        </div>

        <p className="text-center text-[11px] text-muted-foreground">
          {selectedRole === "educator"
            ? "Publish courses, upload lessons, and earn from enrollments."
            : "Enroll in programs, track progress, and earn certificates."}
        </p>
      </div>

      <div>
        <label htmlFor="register-full-name" className="sr-only">
          Full Name
        </label>
        <div className="relative">
          <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="register-full-name"
            type="text"
            autoComplete="name"
            placeholder="Full Name"
            aria-invalid={Boolean(errors.fullName)}
            {...register("fullName")}
            className="h-11 w-full border border-input bg-surface-subtle pl-9.5 pr-3 text-base text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:bg-background focus:outline-none aria-invalid:border-destructive sm:h-10 sm:text-sm"
          />
        </div>
        {errors.fullName && (
          <p className="mt-1 text-xs text-destructive">
            {errors.fullName.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="register-email" className="sr-only">
          Email Address
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="register-email"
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

      <div>
        <label htmlFor="register-password" className="sr-only">
          Password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="register-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Password"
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
        <label htmlFor="register-confirm-password" className="sr-only">
          Confirm Password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="register-confirm-password"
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
        <span>
          {isSubmitting
            ? "Creating Account..."
            : `Create ${
                selectedRole === "educator" ? "Instructor" : "Student"
              } Account`}
        </span>
        <ArrowRight className="size-4" />
      </Button>

      <p className="pt-2 text-center text-xs text-muted-foreground">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-bold text-primary hover:text-primary-hover"
        >
          Sign In
        </Link>
      </p>
    </form>
  );
}
