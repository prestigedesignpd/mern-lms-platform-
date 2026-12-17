import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CreditCard,
  Gift,
  GraduationCap,
  Headphones,
  HelpCircle,
  Info,
  Mail,
  Minus,
  Play,
  Plus,
  RefreshCw,
  Tag,
  UserPlus,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { FAQ_ITEMS } from "@/assets/mocks/public-pages.mock";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FAQ_ICONS = [
  GraduationCap,
  Play,
  RefreshCw,
  BookOpen,
  Gift,
  UserPlus,
  CreditCard,
  Headphones,
];

const QUICK_LINKS = [
  { label: "Courses", href: "/courses", icon: BookOpen },
  { label: "Instructors", href: "/instructors", icon: Users },
  { label: "About Us", href: "/about", icon: Info },
  { label: "Pricing", href: "/pricing", icon: Tag },
  { label: "Contact Us", href: "/contact", icon: Mail },
] as const;

export function FAQPage() {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0]?.id ?? "faq-1");

  return (
    <>
      {/* Hero */}
      <section className="bg-surface-subtle/75 py-6 sm:py-8 lg:py-10">
        <div className="lms-container grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 border border-primary/15 bg-primary-soft/75 px-3 py-1 text-[11px] font-bold text-primary">
              <HelpCircle className="size-3.5" />
              <span>Help &amp; Support</span>
            </span>

            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem]">
              Frequently Asked <span className="text-primary">Questions</span>
            </h1>

            <p className="max-w-md text-sm text-muted-foreground sm:text-base">
              Find quick answers to common questions about our LMS platform.
            </p>

            <div className="pt-1">
              <Button
                render={<Link to="/courses" />}
                className="h-11 rounded-none bg-primary px-6 text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:h-10"
              >
                <span>Browse Courses</span>
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <img
              src={heroLearningIllustration}
              alt="Frequently asked questions illustration"
              className="h-36 w-auto select-none object-contain sm:h-44 lg:h-48"
            />
          </div>
        </div>
      </section>

      {/* Main FAQ Content */}
      <section className="py-10 sm:py-12">
        <div className="lms-container grid gap-6 lg:grid-cols-12">
          {/* Left Quick Links + Support Card (orders after FAQ on mobile) */}
          <aside className="order-2 space-y-4 lg:order-1 lg:col-span-4">
            <div className="border border-border bg-surface-lavender/50 p-5">
              <h2 className="border-l-2 border-primary pl-2.5 text-sm font-extrabold text-foreground">
                Quick Links
              </h2>

              <ul className="mt-4 space-y-2">
                {QUICK_LINKS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.label}>
                      <Link
                        to={item.href}
                        className="flex items-center gap-2.5 px-2 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-white hover:text-primary sm:text-sm"
                      >
                        <Icon className="size-4 text-primary" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="border border-border bg-surface-lavender/50 p-5 text-center">
              <div className="mx-auto mb-3 flex size-12 items-center justify-center bg-primary-soft text-primary">
                <Headphones className="size-6" />
              </div>
              <h3 className="text-sm font-extrabold text-foreground">
                Still have questions?
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Our support team is here to help.
              </p>
              <Button
                render={<Link to="/contact" />}
                className="mt-4 h-10 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                <span>Contact Support</span>
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </aside>

          {/* Right FAQ Accordion */}
          <div className="order-1 space-y-2.5 lg:order-2 lg:col-span-8">
            {FAQ_ITEMS.map((faq, index) => {
              const Icon = FAQ_ICONS[index % FAQ_ICONS.length];
              const isOpen = openId === faq.id;

              return (
                <div
                  key={faq.id}
                  className={cn(
                    "border transition-colors",
                    isOpen
                      ? "border-primary/40 bg-primary-soft/30"
                      : "border-border bg-card"
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? "" : faq.id)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <Icon className="size-4 shrink-0 text-primary" />
                      <span className="text-sm font-bold text-foreground">
                        {faq.question}
                      </span>
                    </span>

                    {isOpen ? (
                      <Minus className="size-4 shrink-0 text-primary" />
                    ) : (
                      <Plus className="size-4 shrink-0 text-muted-foreground" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="border-t border-border/60 px-4 py-3.5 pl-11 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="pb-10 sm:pb-12">
        <div className="lms-container">
          <div className="lms-cta-gradient flex flex-col items-start justify-between gap-5 px-6 py-7 text-white sm:flex-row sm:items-center sm:px-10">
            <div className="flex items-center gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center bg-white/15 text-white">
                <GraduationCap className="size-6" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold tracking-tight sm:text-xl">
                  Have More Questions?
                </h2>
                <p className="mt-0.5 text-xs text-indigo-100 sm:text-sm">
                  Get in touch with our support team for personalized help.
                </p>
              </div>
            </div>

            <Button
              render={<Link to="/contact" />}
              className="h-11 w-full shrink-0 rounded-none bg-white px-6 text-xs font-bold text-primary hover:bg-indigo-50 sm:h-10 sm:w-auto"
            >
              <span>Contact Us</span>
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
