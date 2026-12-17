import type { PlatformStatItem } from "@/types/public.types";

interface StatsStripProps {
  stats: PlatformStatItem[];
}

export function StatsStrip({ stats }: StatsStripProps) {
  return (
    <section aria-label="Platform highlights" className="border-y border-border bg-surface-subtle">
      <div className="lms-container">
        <div className="grid grid-cols-2 divide-y divide-border sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {stats.map((stat) => (
            <div key={stat.id} className="px-4 py-5 text-center">
              <p className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
