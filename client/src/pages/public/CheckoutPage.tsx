import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  CreditCard,
  Headphones,
  Landmark,
  Lock,
  Mail,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Tag,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  checkoutCardSchema,
  type CheckoutFormValues,
} from "@/schemas/checkout.schema";
import { getApiErrorMessage } from "@/services/api/axios";
import { courseService } from "@/services/course.service";
import { paymentService } from "@/services/payment.service";
import { useAuthStore } from "@/store";

const PAYMENT_METHODS = [
  {
    id: "card",
    label: "Credit / Debit Card",
    description: "Visa, Mastercard & Verve via Paystack",
    icon: CreditCard,
  },
  {
    id: "bank",
    label: "Bank Transfer",
    description: "Instant transfer via Paystack",
    icon: Landmark,
  },
  {
    id: "ussd",
    label: "USSD / Mobile",
    description: "Pay quickly from your mobile phone",
    icon: Smartphone,
  },
] as const;

export function CheckoutPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const courseQuery = useQuery({
    queryKey: ["public-course", slug],
    queryFn: () => courseService.getCourseBySlug(slug ?? ""),
    enabled: Boolean(slug),
  });
  const [step, setStep] = useState<1 | 2>(1);
  const [promoInput, setPromoInput] = useState("");
  const [appliedDiscountRate, setAppliedDiscountRate] = useState(0);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutCardSchema),
    defaultValues: {
      paymentMethod: "card",
      cardNumber: "",
      expiryDate: "",
      cvv: "",
      cardholderName: "",
      promoCode: "",
    },
  });

  const paymentMethod = watch("paymentMethod");

  if (courseQuery.isLoading) {
    return (
      <section className="py-16">
        <div className="lms-container">
          <LoadingState message="Loading checkout details..." />
        </div>
      </section>
    );
  }

  const course = courseQuery.data;

  if (courseQuery.isError || !course) {
    return (
      <section className="py-16">
        <div className="lms-container">
          <ErrorState
            description="Course not found or unable to load checkout."
            onRetry={() => courseQuery.refetch()}
          />
        </div>
      </section>
    );
  }

  const discountAmount = Number((course.price * appliedDiscountRate).toFixed(2));
  const totalAmount = Math.max(0, Number((course.price - discountAmount).toFixed(2)));

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === "SAVE10" || code === "LMS20") {
      const rate = code === "LMS20" ? 0.2 : 0.1;
      setAppliedDiscountRate(rate);
      toast.success(`Promo code ${code} applied (${rate * 100}% off)!`);
    } else {
      toast.error("Invalid promo code. Try SAVE10.");
    }
  };

  const onSubmit = async (_values: CheckoutFormValues) => {
    if (step === 1) {
      setStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (!isAuthenticated) {
      toast.info("Please sign in to complete your enrollment.");
      navigate("/login");
      return;
    }

    try {
      const initialized = await paymentService.initializePayment({
        courseId: course.id,
      });
      if (initialized.authorizationUrl) {
        window.location.href = initialized.authorizationUrl;
        return;
      }
      navigate(`/checkout/success?reference=${encodeURIComponent(initialized.reference)}`, {
        state: {
          transactionId: initialized.reference,
          courseTitle: course.title,
          courseSlug: course.slug,
          thumbnailUrl: course.thumbnailUrl,
          instructorName: course.instructor.name,
          instructorAvatarUrl: course.instructor.avatarUrl,
          amount: totalAmount,
        },
      });
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Unable to initialize Paystack checkout.")
      );
    }
  };

  return (
    <>
      {/* Header Banner */}
      <section className="overflow-hidden border-b border-primary/10 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] py-6 sm:py-8">
        <div className="lms-container grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Complete Your Purchase
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Secure and easy payment for your course
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroLearningIllustration}
              alt="Secure checkout illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* Stepper */}
      <div className="border-b border-border bg-white py-4">
        <div className="lms-container flex items-center justify-center gap-3 text-xs font-bold sm:gap-6">
          <div className="flex items-center gap-2 text-primary">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-[11px] text-white">
              {step > 1 ? <Check className="size-3.5" /> : "1"}
            </span>
            <span>Payment</span>
          </div>

          <div className="h-px w-8 bg-border sm:w-16" />

          <div
            className={cn(
              "flex items-center gap-2",
              step === 2 ? "text-primary" : "text-muted-foreground"
            )}
          >
            <span
              className={cn(
                "inline-flex size-6 items-center justify-center rounded-full text-[11px]",
                step === 2
                  ? "bg-primary text-white"
                  : "bg-muted text-muted-foreground"
              )}
            >
              2
            </span>
            <span>Review</span>
          </div>

          <div className="h-px w-8 bg-border sm:w-16" />

          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-muted text-[11px]">
              3
            </span>
            <span>Confirmation</span>
          </div>
        </div>
      </div>

      {/* Main Split */}
      <section className="bg-surface-subtle/50 py-8 sm:py-10">
        <div className="lms-container grid gap-6 lg:grid-cols-12">
          {/* Left Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-5 lg:col-span-7"
          >
            {step === 1 ? (
              <>
                {/* Payment Method Selector */}
                <div className="border border-border bg-white p-5 sm:p-6">
                  <div className="mb-4 flex items-center gap-2.5">
                    <CreditCard className="size-5 text-primary" />
                    <div>
                      <h2 className="text-base font-extrabold text-foreground">
                        Payment Method
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        Choose your preferred Paystack payment method
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {PAYMENT_METHODS.map((method) => {
                      const Icon = method.icon;
                      const active = paymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() =>
                            setValue("paymentMethod", method.id, {
                              shouldValidate: true,
                            })
                          }
                          className={cn(
                            "flex flex-col items-start border p-3.5 text-left transition-colors",
                            active
                              ? "border-primary bg-primary-soft/50"
                              : "border-border bg-white hover:border-foreground/30"
                          )}
                        >
                          <div className="mb-2 flex w-full items-center justify-between">
                            <Icon
                              className={cn(
                                "size-5",
                                active ? "text-primary" : "text-muted-foreground"
                              )}
                            />
                            <span
                              className={cn(
                                "size-4 rounded-full border",
                                active
                                  ? "border-4 border-primary bg-white"
                                  : "border-slate-300"
                              )}
                            />
                          </div>
                          <p className="text-xs font-extrabold text-foreground">
                            {method.label}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {method.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Method Details */}
                <div className="border border-border bg-white p-5 sm:p-6">
                  {paymentMethod === "card" ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <CreditCard className="size-4 text-primary" />
                        <h3 className="text-sm font-extrabold text-foreground">
                          Card Details
                        </h3>
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-card-number"
                          className="mb-1.5 block text-xs font-bold text-foreground"
                        >
                          Card Number
                        </label>
                        <input
                          id="checkout-card-number"
                          type="text"
                          inputMode="numeric"
                          placeholder="1234 5678 9012 3456"
                          {...register("cardNumber")}
                          className="h-11 w-full border border-input bg-surface-subtle px-3.5 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none sm:h-10 sm:text-sm"
                        />
                        {errors.cardNumber && (
                          <p className="mt-1 text-xs text-destructive">
                            {errors.cardNumber.message}
                          </p>
                        )}
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="checkout-expiry"
                            className="mb-1.5 block text-xs font-bold text-foreground"
                          >
                            Expiry Date
                          </label>
                          <input
                            id="checkout-expiry"
                            type="text"
                            placeholder="MM/YY"
                            {...register("expiryDate")}
                            className="h-11 w-full border border-input bg-surface-subtle px-3.5 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none sm:h-10 sm:text-sm"
                          />
                          {errors.expiryDate && (
                            <p className="mt-1 text-xs text-destructive">
                              {errors.expiryDate.message}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="checkout-cvv"
                            className="mb-1.5 block text-xs font-bold text-foreground"
                          >
                            CVV
                          </label>
                          <input
                            id="checkout-cvv"
                            type="password"
                            inputMode="numeric"
                            maxLength={4}
                            placeholder="123"
                            {...register("cvv")}
                            className="h-11 w-full border border-input bg-surface-subtle px-3.5 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none sm:h-10 sm:text-sm"
                          />
                          {errors.cvv && (
                            <p className="mt-1 text-xs text-destructive">
                              {errors.cvv.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-name"
                          className="mb-1.5 block text-xs font-bold text-foreground"
                        >
                          Cardholder Name
                        </label>
                        <input
                          id="checkout-name"
                          type="text"
                          placeholder="Enter cardholder name"
                          {...register("cardholderName")}
                          className="h-11 w-full border border-input bg-surface-subtle px-3.5 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none sm:h-10 sm:text-sm"
                        />
                        {errors.cardholderName && (
                          <p className="mt-1 text-xs text-destructive">
                            {errors.cardholderName.message}
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 py-2 text-xs text-muted-foreground sm:text-sm">
                      <p className="font-bold text-foreground">
                        {paymentMethod === "bank"
                          ? "Paystack Bank Transfer"
                          : "Paystack USSD / Mobile Checkout"}
                      </p>
                      <p>
                        Continue to review your order. You will be redirected to
                        Paystack&apos;s verified checkout session to complete
                        payment securely.
                      </p>
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="mt-5 h-11 w-full rounded-none bg-primary text-sm font-bold text-primary-foreground hover:bg-primary-hover"
                  >
                    <Lock className="size-4" />
                    <span>Continue to Review — ${totalAmount.toFixed(2)}</span>
                  </Button>

                  <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                    <ShieldCheck className="size-3.5 text-emerald-600" />
                    <span>Your payment is secure and encrypted</span>
                  </p>
                </div>
              </>
            ) : (
              /* Step 2: Review & Confirm */
              <div className="border border-border bg-white p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-hover"
                >
                  <ArrowLeft className="size-3.5" />
                  <span>Edit Payment Details</span>
                </button>

                <h2 className="text-lg font-extrabold text-foreground">
                  Review Your Order
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Confirm your course and payment method before completing the
                  purchase.
                </p>

                <dl className="mt-5 divide-y divide-border/70 border border-border bg-surface-subtle/50 px-4 text-xs">
                  <div className="flex justify-between py-3">
                    <dt className="text-muted-foreground">Course</dt>
                    <dd className="font-bold text-foreground">{course.title}</dd>
                  </div>
                  <div className="flex justify-between py-3">
                    <dt className="text-muted-foreground">Payment Method</dt>
                    <dd className="font-semibold capitalize text-foreground">
                      {paymentMethod === "card"
                        ? "Credit / Debit Card"
                        : paymentMethod === "bank"
                          ? "Bank Transfer (Paystack)"
                          : "USSD / Mobile (Paystack)"}
                    </dd>
                  </div>
                  <div className="flex justify-between py-3">
                    <dt className="text-muted-foreground">Total to Pay</dt>
                    <dd className="text-sm font-extrabold text-primary">
                      ${totalAmount.toFixed(2)}
                    </dd>
                  </div>
                </dl>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-5 h-11 w-full rounded-none bg-primary text-sm font-bold text-primary-foreground hover:bg-primary-hover"
                >
                  <Lock className="size-4" />
                  <span>
                    {isSubmitting
                      ? "Processing Payment..."
                      : `Pay Now - $${totalAmount.toFixed(2)}`}
                  </span>
                </Button>
              </div>
            )}
          </form>

          {/* Right Order Summary & Trust Sidebar */}
          <aside className="space-y-4 lg:col-span-5">
            <div className="border border-border bg-white p-5">
              <div className="mb-4 flex items-center gap-2 text-sm font-extrabold text-foreground">
                <ShoppingCart className="size-4 text-primary" />
                <span>Order Summary</span>
              </div>

              <div className="flex items-center gap-3 border-b border-border/70 pb-4">
                <img
                  src={course.thumbnailUrl}
                  alt={course.title}
                  className="aspect-[16/10] w-20 shrink-0 object-cover"
                />
                <div className="min-w-0">
                  <p className="line-clamp-2 text-xs font-extrabold text-foreground sm:text-sm">
                    {course.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    By {course.instructor.name}
                  </p>
                </div>
              </div>

              {/* Promo Code */}
              <div className="mt-4 flex gap-2">
                <label htmlFor="checkout-promo" className="sr-only">
                  Promo code
                </label>
                <input
                  id="checkout-promo"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (try SAVE10)"
                  className="h-9 min-w-0 flex-1 border border-input bg-surface-subtle px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleApplyPromo}
                  className="h-9 rounded-none px-3 text-xs font-semibold"
                >
                  Apply
                </Button>
              </div>

              <div className="mt-4 space-y-2 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Course Price</span>
                  <span className="font-semibold text-foreground">
                    ${course.price.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <span>Discount</span>
                    <Tag className="size-3 text-emerald-600" />
                  </span>
                  <span className="font-semibold text-emerald-600">
                    -${discountAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between bg-primary-soft px-4 py-3">
                <span className="text-xs font-extrabold text-foreground">
                  Total Amount
                </span>
                <span className="text-xl font-extrabold text-primary">
                  ${totalAmount.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="border border-border bg-white p-5">
              <div className="mb-3 flex items-center gap-2 text-xs font-extrabold text-foreground">
                <ShieldCheck className="size-4 text-primary" />
                <span>Secure Checkout</span>
              </div>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-3.5 text-emerald-600" />
                  <span>256-bit SSL encryption</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-3.5 text-emerald-600" />
                  <span>Verified Paystack payment processing</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="size-3.5 text-emerald-600" />
                  <span>30-day money-back guarantee</span>
                </li>
              </ul>
            </div>

            <div className="border border-primary/15 bg-surface-lavender/60 p-4 text-center">
              <div className="mx-auto mb-2 flex size-9 items-center justify-center bg-white text-primary">
                <Headphones className="size-4" />
              </div>
              <p className="text-xs font-extrabold text-foreground">
                Need Help?
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Contact our support team
              </p>
              <Link
                to="/contact"
                className="mt-2.5 inline-flex h-8 items-center gap-1.5 border border-border bg-white px-3 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
              >
                <Mail className="size-3.5 text-primary" />
                <span>support@lms.com</span>
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
