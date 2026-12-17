import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface StatsCardProps {
  label: string;
  value: string;
  delta?: string;
  icon: LucideIcon;
  iconBgClass?: string;
  iconColorClass?: string;
}

export function StatsCard({
  label,
  value,
  delta,
  icon: Icon,
  iconBgClass = "bg-primary-soft",
  iconColorClass = "text-primary",
}: StatsCardProps) {
  return (
    <div className="flex items-center gap-4 border border-border bg-card p-4 transition-colors hover:border-slate-300">
      <div
        className={cn(
          "flex size-11 shrink-0 items-center justify-center",
          iconBgClass,
          iconColorClass
        )}
      >
        <Icon className="size-5" />
      </div>

      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-slate-500">{label}</p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            {value}
          </span>
          {delta && (
            <span className="text-[11px] font-medium text-emerald-600">
              {delta}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
