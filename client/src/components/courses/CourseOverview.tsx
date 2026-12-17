import { Check, CheckCircle2, Users } from "lucide-react";

interface CourseOverviewProps {
  description: string;
  highlights: string[];
  requirements: string[];
  targetAudience: string[];
}

export function CourseOverview({
  description,
  highlights,
  requirements,
  targetAudience,
}: CourseOverviewProps) {
  return (
    <section id="overview" className="scroll-mt-24 space-y-8 py-8 sm:py-10">
      {/* What You'll Learn Box */}
      <div className="border border-border bg-surface-subtle/60 p-5 sm:p-6">
        <h2 className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
          What You&apos;ll Learn
        </h2>

        {highlights.length === 0 ? (
          <p className="mt-3 text-xs text-muted-foreground">
            Learning outcomes will appear here once added by the instructor.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm text-foreground"
              >
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* About This Course */}
      <div className="space-y-3">
        <h2 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
          About This Course
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      </div>

      {/* Requirements & Target Audience */}
      <div className="grid gap-6 border-t border-border/70 pt-6 md:grid-cols-2">
        <div>
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-foreground">
            Requirements
          </h3>
          {requirements.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">
              No prior prerequisites specified.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {requirements.map((req) => (
                <li
                  key={req}
                  className="flex items-start gap-2.5 text-sm text-muted-foreground"
                >
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-foreground">
            Who This Course Is For
          </h3>
          {targetAudience.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Open to all learners interested in this topic.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {targetAudience.map((aud) => (
                <li
                  key={aud}
                  className="flex items-start gap-2.5 text-sm text-muted-foreground"
                >
                  <Users className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{aud}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
