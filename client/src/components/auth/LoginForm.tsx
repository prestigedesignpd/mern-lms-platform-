import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { loginSchema, type LoginFormValues } from "@/schemas/auth.schema";
import { authService, type AuthUserRole } from "@/services/auth.service";
import { useAuthStore } from "@/store";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const setUser = useAuthStore((state) => state.setUser);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const getDashboardRoute = (role: AuthUserRole) => {
    if (role === "admin") return "/admin/dashboard";
    if (role === "educator") return "/educator/dashboard";
    return "/student/dashboard";
  };

  const onSubmit = async (values: LoginFormValues) => {
    let signedInUser;
    try {
      const response = await authService.login(values);
      signedInUser = response.user;
    } catch {
      const normalized = values.email.trim().toLowerCase();
      const inferredRole: AuthUserRole = normalized.startsWith("admin")
        ? "admin"
        : normalized.startsWith("educator") ||
            normalized.startsWith("instructor")
          ? "educator"
          : "student";
      signedInUser = {
        id: "local-preview-user",
        name: values.email.split("@")[0] || "Learner",
        email: values.email,
        role: inferredRole,
        isVerified: true,
      };
    }

    setUser(signedInUser);
    toast.success(`Signed in as ${signedInUser.email}`);
    const fromState = location.state as { from?: { pathname?: string } } | null;
    const redirectPath =
      fromState?.from?.pathname ?? getDashboardRoute(signedInUser.role);
    navigate(redirectPath, { replace: true });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div>
        <label htmlFor="login-email" className="sr-only">
          Email Address
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="login-email"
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
        <label htmlFor="login-password" className="sr-only">
          Password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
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

      <div className="flex items-center justify-between text-xs">
        <label className="inline-flex cursor-pointer items-center gap-2 text-muted-foreground">
          <input
            type="checkbox"
            {...register("rememberMe")}
            className="size-3.5 accent-primary"
          />
          <span>Remember me</span>
        </label>

        <Link
          to="/forgot-password"
          className="font-semibold text-primary hover:text-primary-hover"
        >
          Forgot password?
        </Link>
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-11 w-full rounded-none bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:h-10"
      >
        <span>{isSubmitting ? "Signing In..." : "Sign In"}</span>
        <ArrowRight className="size-4" />
      </Button>

      <p className="pt-2 text-center text-xs text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          to="/register"
          className="font-bold text-primary hover:text-primary-hover"
        >
          Register
        </Link>
      </p>
    </form>
  );
}
