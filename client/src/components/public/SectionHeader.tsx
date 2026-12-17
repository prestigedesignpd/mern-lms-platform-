import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionHref?: string;
  align?: "left" | "center";
}

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  actionHref,
  align = "left",
}: SectionHeaderProps) {
  if (align === "center") {
    return (
      <div className="mx-auto mb-7 max-w-2xl text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[1.75rem]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
            {subtitle}
          </p>
        )}
        {actionLabel && actionHref && (
          <div className="mt-3">
            <Link
              to={actionHref}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
            >
              <span>{actionLabel}</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
      )}
    >
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[1.65rem]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
        )}
      </div>

      {actionLabel && actionHref && (
        <Link
          to={actionHref}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}
