import { ArrowRight, FileText, GraduationCap, Scale } from "lucide-react";
import { Link } from "react-router-dom";

import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { TERMS_SECTIONS } from "@/assets/mocks/public-pages.mock";
import { Button } from "@/components/ui/button";

export function TermsPage() {
  const leftSections = TERMS_SECTIONS.slice(0, 4);
  const rightSections = TERMS_SECTIONS.slice(4);

  return (
    <>
      {/* Hero */}
      <section className="bg-surface-subtle/75 py-6 sm:py-8 lg:py-10">
        <div className="lms-container grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 border border-primary/15 bg-primary-soft/75 px-3 py-1 text-[11px] font-bold text-primary">
              <FileText className="size-3.5" />
              <span>Legal Information</span>
            </span>

            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem]">
              Terms &amp; <span className="text-primary">Conditions</span>
            </h1>

            <p className="max-w-md text-sm text-muted-foreground sm:text-base">
              Please read these terms carefully before using our platform.
            </p>

            <div className="pt-1">
              <Button
                render={<Link to="/register" />}
                className="h-11 rounded-none bg-primary px-6 text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:h-10"
              >
                <span>I Agree to Terms</span>
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <img
              src={heroLearningIllustration}
              alt="Terms and legal information illustration"
              className="h-36 w-auto select-none object-contain sm:h-44 lg:h-48"
            />
          </div>
        </div>
      </section>

      {/* Terms 2-Column Content */}
      <section className="py-10 sm:py-12">
        <div className="lms-container grid gap-8 lg:grid-cols-12">
          {/* Left Column (1–4) */}
          <div className="space-y-6 lg:col-span-6">
            {leftSections.map((section) => (
              <article
                key={section.number}
                className="border-b border-border/70 pb-6 last:border-b-0"
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-6 shrink-0 items-center justify-center bg-primary text-xs font-extrabold text-primary-foreground">
                    {section.number}
                  </span>
                  <h2 className="text-base font-extrabold text-foreground sm:text-lg">
                    {section.title}
                  </h2>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {section.body}
                </p>

                {section.bullets && (
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-xs text-muted-foreground sm:text-sm">
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>

          {/* Right Column (Legal Card + 5–7) */}
          <div className="space-y-6 lg:col-span-6">
            <div className="flex flex-col items-center justify-center border border-border bg-surface-lavender/60 p-6 text-center">
              <div className="mb-3 flex size-14 items-center justify-center bg-primary text-primary-foreground">
                <Scale className="size-7" />
              </div>
              <h2 className="text-base font-extrabold text-foreground">
                Fair &amp; Transparent Platform Rules
              </h2>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                Designed to protect learners, educators, and intellectual
                property across all courses.
              </p>
            </div>

            {rightSections.map((section) => (
              <article
                key={section.number}
                className="border-b border-border/70 pb-6 last:border-b-0"
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-6 shrink-0 items-center justify-center bg-primary text-xs font-extrabold text-primary-foreground">
                    {section.number}
                  </span>
                  <h2 className="text-base font-extrabold text-foreground sm:text-lg">
                    {section.title}
                  </h2>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {section.body}
                </p>
              </article>
            ))}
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
                  Have Questions?
                </h2>
                <p className="mt-0.5 text-xs text-indigo-100 sm:text-sm">
                  Our support team is here to help.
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
