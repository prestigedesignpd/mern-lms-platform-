import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import authAccessDeniedIllustration from "@/assets/illustrations/auth-access-denied.svg";
import { Button } from "@/components/ui/button";
import { AuthLayout } from "@/layouts/AuthLayout";

export function UnauthorizedPage() {
  return (
    <AuthLayout
      illustrationSrc={authAccessDeniedIllustration}
      illustrationAlt="Access denied illustration"
      title="Access Denied"
      subtitle="You don't have permission to access this page."
    >
      <div className="space-y-4 text-center">
        <Button
          render={<Link to="/" />}
          className="h-11 w-full rounded-none bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:h-10"
        >
          <span>Go Back Home</span>
          <ArrowRight className="size-4" />
        </Button>

        <p className="text-xs text-muted-foreground">
          Need a different account?{" "}
          <Link
            to="/login"
            className="font-bold text-primary hover:text-primary-hover"
          >
            Sign In
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
