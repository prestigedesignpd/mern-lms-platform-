import { useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  Gem,
  Minus,
  Send,
  Star,
} from "lucide-react";
import { Link } from "react-router-dom";

import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { HOME_MOCK_DATA } from "@/assets/mocks/home.mock";
import {
  FAQ_ITEMS,
  PLAN_COMPARISON_ROWS,
  PRICING_PLANS,
} from "@/assets/mocks/public-pages.mock";
import { CTASection } from "@/components/public/CTASection";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PLAN_ICONS = {
  free: Send,
  pro: Star,
  business: Gem,
} as const;

export function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">(
    "monthly"
  );
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const pricingFaqs = FAQ_ITEMS.slice(2, 6);

  return (
    <>
      {/* Hero */}
      <section className="bg-surface-subtle/75 py-6 sm:py-8 lg:py-10">
        <div className="lms-container grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 border border-primary/15 bg-primary-soft/75 px-3 py-1 text-[11px] font-bold text-primary">
              <Crown className="size-3.5" />
              <span>Simple &amp; Transparent</span>
            </span>

            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem]">
              Flexible Pricing for{" "}
              <span className="text-primary">Everyone</span>
            </h1>

            <p className="max-w-md text-sm text-muted-foreground sm:text-base">
              Choose the perfect plan and start your learning journey today.
            </p>

            <div className="pt-1">
              <Button
                render={<Link to="/register" />}
                className="h-11 rounded-none bg-primary px-6 text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:h-10"
              >
                <span>Start Learning</span>
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <img
              src={heroLearningIllustration}
              alt="Flexible LMS pricing illustration"
              className="h-36 w-auto select-none object-contain sm:h-44 lg:h-48"
            />
          </div>
        </div>
      </section>

      {/* Billing Toggle & Plan Cards */}
      <section className="py-10 sm:py-12">
        <div className="lms-container">
          {/* Monthly / Yearly Toggle */}
          <div className="mb-8 flex justify-center">
            <div
              role="tablist"
              aria-label="Billing cycle"
              className="inline-flex border border-border bg-card p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={billingCycle === "monthly"}
                onClick={() => setBillingCycle("monthly")}
                className={cn(
                  "px-5 py-2 text-xs font-bold transition-colors",
                  billingCycle === "monthly"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={billingCycle === "yearly"}
                onClick={() => setBillingCycle("yearly")}
                className={cn(
                  "inline-flex items-center gap-2 px-5 py-2 text-xs font-bold transition-colors",
                  billingCycle === "yearly"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span>Yearly</span>
                <span
                  className={cn(
                    "px-1.5 py-0.5 text-[10px] font-extrabold",
                    billingCycle === "yearly"
                      ? "bg-white/20 text-white"
                      : "bg-primary-soft text-primary"
                  )}
                >
                  Save 20%
                </span>
              </button>
            </div>
          </div>

          {/* 3 Pricing Cards */}
          <div className="grid gap-5 lg:grid-cols-3">
            {PRICING_PLANS.map((plan) => {
              const Icon = PLAN_ICONS[plan.id];
              const price =
                billingCycle === "yearly"
                  ? plan.yearlyPrice
                  : plan.monthlyPrice;

              return (
                <article
                  key={plan.id}
                  className={cn(
                    "relative flex flex-col justify-between border bg-card p-6",
                    plan.popular
                      ? "border-primary shadow-md"
                      : "border-border"
                  )}
                >
                  {plan.popular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-primary-foreground">
                      Most Popular
                    </span>
                  )}

                  <div>
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center bg-primary-soft text-primary">
                        <Icon className="size-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-extrabold text-foreground">
                          {plan.name}
                        </h2>
                        <p className="text-xs text-muted-foreground">
                          {plan.tagline}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex items-baseline gap-1.5 border-b border-border/70 pb-5">
                      <span className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                        ${price}
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">
                        /month
                      </span>
                    </div>

                    <ul className="mt-5 space-y-2.5">
                      {plan.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-xs text-foreground sm:text-sm"
                        >
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-2">
                    <Button
                      render={<Link to={plan.ctaHref} />}
                      variant={plan.popular ? "default" : "outline"}
                      className={cn(
                        "h-11 w-full rounded-none text-xs font-bold sm:h-10",
                        plan.popular &&
                          "bg-primary text-primary-foreground hover:bg-primary-hover"
                      )}
                    >
                      {plan.ctaLabel}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Compare Plans Table */}
      <section className="border-t border-border/70 bg-surface-subtle/60 py-10 sm:py-12">
        <div className="lms-container">
          <div className="overflow-x-auto border border-border bg-white">
            <table className="w-full min-w-[540px] text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="p-4">
                    <span className="block text-base font-extrabold text-foreground">
                      Compare Plans
                    </span>
                    <span className="text-xs font-normal text-muted-foreground">
                      See what&apos;s included in each plan.
                    </span>
                  </th>
                  <th className="p-4 text-center font-extrabold text-foreground">
                    Free
                  </th>
                  <th className="p-4 text-center font-extrabold text-primary">
                    Pro
                  </th>
                  <th className="p-4 text-center font-extrabold text-foreground">
                    Business
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {PLAN_COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature}>
                    <td className="p-4 font-medium text-foreground">
                      {row.feature}
                    </td>
                    {(["free", "pro", "business"] as const).map((tier) => (
                      <td key={tier} className="p-4 text-center">
                        {row[tier] ? (
                          <Check className="mx-auto size-4 text-primary" />
                        ) : (
                          <Minus className="mx-auto size-4 text-muted-foreground/50" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="py-10 sm:py-12">
        <div className="lms-container">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Frequently Asked Questions
              </h2>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Find quick answers to common questions.
              </p>
            </div>
            <Link
              to="/faq"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover"
            >
              <span>View All FAQs</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {pricingFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="border border-border bg-card">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-xs font-bold text-foreground hover:bg-muted/50 sm:text-sm"
                  >
                    <span>{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="size-4 shrink-0 text-primary" />
                    ) : (
                      <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="border-t border-border/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CTASection data={HOME_MOCK_DATA.ctaBanner} />
    </>
  );
}
