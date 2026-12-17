import { ArrowRight, Trophy } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import type { HomePageData } from "@/types/public.types";

interface CTASectionProps {
  data: HomePageData["ctaBanner"];
}

export function CTASection({ data }: CTASectionProps) {
  const { t } = useTranslation();

  return (
    <section className="py-8 sm:py-12">
      <div className="lms-container">
        <div className="relative overflow-hidden rounded-2xl lms-cta-gradient px-6 py-8 text-white shadow-lg sm:px-10 sm:py-10">
          {/* Subtle decorative shapes matching the design */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-12 size-48 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-44 h-24 w-40 rotate-12 bg-white/5"
          />

          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-start gap-4 sm:items-center">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-amber-300 shadow-inner">
                <Trophy className="size-6" />
              </div>
              <div>
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  {t("home.ctaTitle", { defaultValue: data.title })}
                </h2>
                <p className="mt-1 text-sm text-indigo-100 sm:text-base">
                  {t("home.ctaSubtitle", { defaultValue: data.subtitle })}
                </p>
              </div>
            </div>

            <Button
              render={<Link to={data.buttonHref} />}
              className="h-11 shrink-0 rounded-lg bg-white px-6 text-sm font-semibold text-primary shadow-sm hover:bg-indigo-50"
            >
              <span>{t("home.ctaButton", { defaultValue: data.buttonLabel })}</span>
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
