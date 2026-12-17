import {
  ArrowRight,
  Headphones,
  Laptop,
  Play,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import type { HomePageData, ValuePropItem } from "@/types/public.types";

const VALUE_PROP_ICONS: Record<ValuePropItem["icon"], LucideIcon> = {
  play: Play,
  laptop: Laptop,
  shield: ShieldCheck,
  headphones: Headphones,
};

interface WhyChooseSectionProps {
  data: HomePageData["whyChoose"];
}

export function WhyChooseSection({ data }: WhyChooseSectionProps) {
  const { t } = useTranslation();

  return (
    <section className="py-6 sm:py-8">
      <div className="lms-container">
        <div className="rounded-2xl bg-surface-lavender px-6 py-8 sm:px-8 lg:px-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-3">
              <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                {t("home.whyTitle", { defaultValue: data.title })}
              </h2>
              <p className="text-sm text-slate-600">
                {t("home.whySubtitle", { defaultValue: data.subtitle })}
              </p>
              <div className="pt-2">
                <Button
                  render={<Link to={data.ctaHref} />}
                  className="h-9 rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground hover:bg-primary-hover"
                >
                  <span>{t("home.whyCta", { defaultValue: data.ctaLabel })}</span>
                  <ArrowRight className="size-3.5" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-border">
              {data.items.map((item) => {
                const Icon = VALUE_PROP_ICONS[item.icon];
                return (
                  <div
                    key={item.id}
                    className="flex flex-col items-center text-center lg:px-5"
                  >
                    <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="text-sm font-bold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
