import { CheckCircle2, Quote, Star } from "lucide-react";

import type { TestimonialItem } from "@/types/public.types";

interface TestimonialCardProps {
  testimonial: TestimonialItem;
}

export function TestimonialCard({ testimonial }: TestimonialCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-none border border-border bg-card p-6 transition-colors duration-150 hover:border-foreground/30">
      <div>
        <div className="mb-4 flex items-center justify-between gap-2">
          <div
            className="flex items-center gap-0.5"
            aria-label={`${testimonial.rating} out of 5 stars`}
          >
            {Array.from({ length: testimonial.rating }).map((_, idx) => (
              <Star
                key={idx}
                className="size-3.5 fill-rating-star text-rating-star"
              />
            ))}
          </div>
          <span className="inline-flex items-center gap-1 bg-primary-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
            <CheckCircle2 className="size-3" />
            Verified Learner
          </span>
        </div>

        <Quote className="mb-2 size-5 text-primary/30" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-foreground/90">
          {testimonial.quote}
        </p>
      </div>

      <div className="mt-6 flex items-center gap-3 border-t border-border/70 pt-4">
        <img
          src={testimonial.avatarUrl}
          alt={testimonial.name}
          className="size-10 shrink-0 rounded-full bg-secondary object-cover ring-1 ring-border"
          loading="lazy"
        />
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-foreground">
            {testimonial.name}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {testimonial.role} · {testimonial.courseTitle}
          </p>
        </div>
      </div>
    </article>
  );
}
