import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Headphones,
  Home,
  Loader2,
  Mail,
  Play,
  Star,
} from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { courseService } from "@/services/course.service";
import { paymentService } from "@/services/payment.service";

interface PaymentSuccessState {
  transactionId?: string;
  courseTitle?: string;
  courseSlug?: string;
  thumbnailUrl?: string;
  instructorName?: string;
  instructorAvatarUrl?: string;
  amount?: number;
}

const NEXT_STEPS = [
  {
    icon: Mail,
    title: "Check Your Email",
    description: "Your course access details have been sent to your email.",
  },
  {
    icon: Play,
    title: "Start Learning",
    description: "Begin your course journey right away.",
  },
  {
    icon: Headphones,
    title: "Need Help?",
    description: "Contact our support team if you have any questions.",
  },
  {
    icon: Star,
    title: "Enjoy Learning!",
    description: "Happy learning with LMS!",
  },
] as const;

export function PaymentSuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const referenceParam = searchParams.get("reference")?.trim();
  const state = (location.state as PaymentSuccessState | null) ?? null;

  const [verifying, setVerifying] = useState(Boolean(referenceParam));
  const [verifiedData, setVerifiedData] = useState<{
    reference: string;
    amount: number;
    courseSlug?: string;
  } | null>(null);

  useEffect(() => {
    if (!referenceParam) return;
    let active = true;

    paymentService
      .verifyPayment(referenceParam)
      .then((result) => {
        if (!active) return;
        if (result.status === "failed") {
          navigate("/checkout/failed", {
            state: { errorMessage: "Payment verification failed." },
            replace: true,
          });
          return;
        }
        setVerifiedData({
          reference: result.reference,
          amount: result.amount,
          ...(result.courseSlug ? { courseSlug: result.courseSlug } : {}),
        });
      })
      .catch(() => {
        // Keep page usable with reference even if backend is unavailable
      })
      .finally(() => {
        if (active) setVerifying(false);
      });

    return () => {
      active = false;
    };
  }, [referenceParam, navigate]);

  const courseSlug = verifiedData?.courseSlug ?? state?.courseSlug ?? "";

  const courseQuery = useQuery({
    queryKey: ["public-course", courseSlug],
    queryFn: () => courseService.getCourseBySlug(courseSlug),
    enabled: Boolean(courseSlug) && !state?.courseTitle,
  });

  const liveCourse = courseQuery.data;
  const transactionId =
    verifiedData?.reference ?? referenceParam ?? state?.transactionId ?? "N/A";
  const courseTitle =
    state?.courseTitle ?? liveCourse?.title ?? "Enrolled Course";
  const thumbnailUrl =
    state?.thumbnailUrl ??
    liveCourse?.thumbnailUrl ??
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80";
  const instructorName =
    state?.instructorName ?? liveCourse?.instructor.name ?? "Course Instructor";
  const instructorAvatarUrl =
    state?.instructorAvatarUrl ??
    liveCourse?.instructor.avatarUrl ??
    `https://ui-avatars.com/api/?name=${encodeURIComponent(instructorName)}&background=6D28D9&color=fff`;
  const amount = verifiedData?.amount ?? state?.amount ?? liveCourse?.price ?? 0;

  return (
    <section className="py-10 sm:py-14">
      <div className="lms-container max-w-3xl space-y-6 text-center">
        {/* Success Badge */}
        <div className="mx-auto flex size-18 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-8 ring-emerald-50">
          <CheckCircle2 className="size-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {verifying ? "Verifying Payment..." : "Payment Successful!"}
          </h1>
          <p className="mx-auto max-w-md text-xs text-muted-foreground sm:text-sm">
            {verifying ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="size-3.5 animate-spin" />
                Confirming your Paystack transaction on the server...
              </span>
            ) : (
              "Your payment has been processed successfully. You can now access your course."
            )}
          </p>
        </div>

        {/* Transaction ID Pill */}
        <div className="inline-flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="size-4 text-emerald-600" />
          <span>
            Transaction ID: <strong className="font-mono">{transactionId}</strong>
          </span>
        </div>

        {/* Course Purchased Card */}
        <div className="flex flex-col items-center justify-between gap-4 border border-border bg-white p-4 text-left sm:flex-row sm:p-5">
          <div className="flex w-full flex-col gap-3.5 sm:flex-row sm:items-center">
            <img
              src={thumbnailUrl}
              alt={courseTitle}
              className="aspect-[16/10] w-full shrink-0 object-cover sm:w-36"
            />
            <div className="space-y-1.5">
              <span className="inline-block bg-primary-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                Course Purchased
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
            <p className="text-xl font-extrabold text-primary">
              ${amount.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            disabled={verifying}
            render={
              <Link
                to={
                  courseSlug ? `/student/learn/${courseSlug}` : "/student/courses"
                }
              />
            }
            className="h-11 rounded-none bg-primary px-6 text-xs font-bold text-primary-foreground hover:bg-primary-hover sm:h-10"
          >
            <Play className="size-3.5 fill-current" />
            <span>
              {verifying
                ? "Verifying Access..."
                : courseSlug
                  ? "Start Learning Now"
                  : "Go to My Courses"}
            </span>
          </Button>

          <Button
            variant="outline"
            render={<Link to="/student/courses" />}
            className="h-11 rounded-none px-6 text-xs font-bold sm:h-10"
          >
            <Home className="size-3.5" />
            <span>Go to My Courses</span>
          </Button>
        </div>

        {/* What Happens Next */}
        <div className="border border-primary/15 bg-surface-lavender/60 p-5 text-left sm:p-6">
          <h2 className="mb-4 text-sm font-extrabold text-foreground">
            What Happens Next?
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {NEXT_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="space-y-1.5 text-center">
                  <div className="mx-auto flex size-9 items-center justify-center rounded-full bg-white text-primary shadow-2xs">
                    <Icon className="size-4" />
                  </div>
                  <p className="text-xs font-extrabold text-foreground">
                    {step.title}
                  </p>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
