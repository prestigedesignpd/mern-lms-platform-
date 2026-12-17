import { ArrowRight, Play, PlayCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { Button } from "@/components/ui/button";
import type { HeroSectionData } from "@/types/public.types";

interface HeroSectionProps {
  data: HeroSectionData;
  onWatchVideo?: () => void;
}

export function HeroSection({ data, onWatchVideo }: HeroSectionProps) {
  const { t } = useTranslation();

  return (
    <section className="relative overflow-hidden bg-background pt-4 pb-8 sm:pt-7 sm:pb-10 lg:pt-10 lg:pb-12">
      <div className="lms-container grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Content: mobile-first clean hierarchy */}
        <div className="order-1 flex flex-col items-start space-y-5 lg:col-span-6">
          <div className="inline-flex items-center gap-2 border border-primary/15 bg-primary-soft/70 px-3 py-1 text-[11px] font-semibold tracking-wide text-primary">
            <span className="inline-flex size-4 items-center justify-center bg-primary text-primary-foreground">
              <Play className="size-2 fill-current" />
            </span>
            <span>{t("home.pillText", { defaultValue: data.pillText })}</span>
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
            {t("home.headlinePrefix", { defaultValue: data.headlinePrefix })}{" "}
            <span className="text-primary">
              {t("home.headlineHighlight", {
                defaultValue: data.headlineHighlight,
              })}
            </span>
          </h1>

          <p className="max-w-md text-sm leading-relaxed text-slate-600 sm:text-base lg:text-lg">
            {t("home.subtitle", { defaultValue: data.subtitle })}
          </p>

          <div className="flex w-full flex-col gap-2.5 pt-1 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
            <Button
              render={<Link to={data.primaryCtaHref} />}
              className="h-11 w-full rounded-none bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary-hover sm:w-auto"
            >
              <span>
                {t("home.exploreCourses", {
                  defaultValue: data.primaryCtaLabel,
                })}
              </span>
              <ArrowRight className="size-4" />
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={onWatchVideo}
              className="h-11 w-full rounded-none border-border bg-background px-5 text-sm font-medium text-slate-800 hover:bg-muted sm:w-auto"
            >
              <PlayCircle className="size-4 text-primary" />
              <span>
                {t("home.watchVideo", {
                  defaultValue: data.secondaryCtaLabel,
                })}
              </span>
            </Button>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <div className="flex -space-x-2">
              {data.learnerAvatars.map((avatarSrc, idx) => (
                <img
                  key={`${avatarSrc}-${idx}`}
                  src={avatarSrc}
                  alt={`Learner ${idx + 1}`}
                  className="size-7 rounded-full border-2 border-background bg-secondary object-cover sm:size-8"
                  loading="lazy"
                />
              ))}
            </div>
            <p className="text-xs font-medium text-slate-700 sm:text-sm">
              {t("home.happyLearners", {
                defaultValue: data.learnersCountLabel,
              })}
            </p>
          </div>
        </div>

        {/* Illustration: cleanly scaled on mobile, balanced on desktop */}
        <div className="order-2 lg:col-span-6">
          <div className="mx-auto max-w-xs sm:max-w-md lg:max-w-xl">
            <img
              src={heroLearningIllustration}
              alt="Learner studying online with laptop and interactive modules"
              className="h-auto w-full select-none object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
