import {
  AlertCircle,
  Headphones,
  HelpCircle,
  Home,
  Mail,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import { Button } from "@/components/ui/button";

interface PaymentFailedState {
  courseTitle?: string;
  courseSlug?: string;
  thumbnailUrl?: string;
  instructorName?: string;
  instructorAvatarUrl?: string;
  amount?: number;
  errorMessage?: string;
}

export function PaymentFailedPage() {
  const location = useLocation();
  const state = (location.state as PaymentFailedState | null) ?? null;

  const courseTitle = state?.courseTitle ?? "Selected Course";
  const courseSlug = state?.courseSlug ?? "";
  const thumbnailUrl =
    state?.thumbnailUrl ??
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80";
  const instructorName = state?.instructorName ?? "Course Instructor";
  const instructorAvatarUrl =
    state?.instructorAvatarUrl ??
    `https://ui-avatars.com/api/?name=${encodeURIComponent(instructorName)}&background=6D28D9&color=fff`;
  const amount = state?.amount ?? 0;
  const errorMessage =
    state?.errorMessage ?? "Insufficient funds or invalid card details.";

  return (
    <section className="py-10 sm:py-14">
      <div className="lms-container max-w-3xl space-y-6 text-center">
        {/* Error Badge */}
        <div className="mx-auto flex size-18 items-center justify-center rounded-full bg-rose-100 text-rose-600 ring-8 ring-rose-50">
          <XCircle className="size-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Payment Failed!
          </h1>
          <p className="mx-auto max-w-md text-xs text-muted-foreground sm:text-sm">
            Unfortunately, your payment could not be processed. Please try again
            or choose another payment method.
          </p>
        </div>

        {/* Error Alert Pill */}
        <div className="inline-flex items-center gap-2 border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700">
          <AlertCircle className="size-4 shrink-0" />
          <span>Error: {errorMessage}</span>
        </div>

        {/* Course Summary Card */}
        <div className="flex flex-col items-center justify-between gap-4 border border-border bg-white p-4 text-left sm:flex-row sm:p-5">
          <div className="flex w-full flex-col gap-3.5 sm:flex-row sm:items-center">
            <img
              src={thumbnailUrl}
              alt={courseTitle}
              className="aspect-[16/10] w-full shrink-0 object-cover sm:w-36"
            />
            <div className="space-y-1.5">
              <span className="inline-block bg-primary-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                Course Purchase
              </span>
              <h2 className="text-base font-extrabold text-foreground">
                {courseTitle}
              </h2>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <img
                  src={instructorAvatarUrl}
                  alt={instructorName}
                  className="size-5 rounded-full bg-secondary object-cover"
                />
                <span>By {instructorName}</span>
              </div>
            </div>
          </div>

          <div className="w-full shrink-0 border-t border-border/70 pt-3 text-left sm:w-auto sm:border-t-0 sm:border-l sm:pl-6 sm:pt-0 sm:text-right">
            <p className="text-[11px] font-medium text-muted-foreground">
              Course Price
            </p>
            <p className="text-xl font-extrabold text-foreground">
              ${amount.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            render={<Link to={`/checkout/${courseSlug}`} />}
            className="h-11 rounded-none bg-primary px-6 text-xs font-bold text-primary-foreground hover:bg-primary-hover sm:h-10"
          >
            <RefreshCw className="size-3.5" />
            <span>Try Again</span>
          </Button>

          <Button
            variant="outline"
            render={<Link to="/" />}
            className="h-11 rounded-none px-6 text-xs font-bold sm:h-10"
          >
            <Home className="size-3.5" />
            <span>Back to Home</span>
          </Button>
        </div>

        {/* Need Help Strip */}
        <div className="grid items-center gap-4 border border-primary/15 bg-surface-lavender/60 p-5 text-left lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-sm font-extrabold text-foreground">
              Need Help?
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              If you continue to experience issues, please contact our support
              team.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-8">
            <a
              href="mailto:support@lms.com"
              className="flex flex-col items-center border border-border bg-white p-3 text-center transition-colors hover:border-primary"
            >
              <Mail className="size-4 text-primary" />
              <span className="mt-1.5 text-xs font-bold text-foreground">
                Email Support
              </span>
              <span className="text-[11px] text-muted-foreground">
                support@lms.com
              </span>
            </a>

            <Link
              to="/contact"
              className="flex flex-col items-center border border-border bg-white p-3 text-center transition-colors hover:border-primary"
            >
              <Headphones className="size-4 text-primary" />
              <span className="mt-1.5 text-xs font-bold text-foreground">
                Contact Support
              </span>
              <span className="text-[11px] text-muted-foreground">
                Chat with us
              </span>
            </Link>

            <Link
              to="/faq"
              className="flex flex-col items-center border border-border bg-white p-3 text-center transition-colors hover:border-primary"
            >
              <HelpCircle className="size-4 text-primary" />
              <span className="mt-1.5 text-xs font-bold text-foreground">
                Help Center
              </span>
              <span className="text-[11px] text-muted-foreground">
                Find answers
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
