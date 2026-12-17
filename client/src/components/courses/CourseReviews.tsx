import { ArrowRight, Star } from "lucide-react";

import type { CourseReviewItem, RatingBreakdownItem } from "@/types/public.types";

interface CourseReviewsProps {
  rating: number;
  reviewCountLabel: string;
  ratingBreakdown: RatingBreakdownItem[];
  reviews: CourseReviewItem[];
}

export function CourseReviews({
  rating,
  reviewCountLabel,
  ratingBreakdown,
  reviews,
}: CourseReviewsProps) {
  return (
    <section
      id="reviews"
      className="scroll-mt-24 border-t border-border/70 py-8 sm:py-10"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
          Student Reviews
        </h2>

        <a
          href="#reviews"
          className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover"
        >
          <span>See all reviews</span>
          <ArrowRight className="size-3.5" />
        </a>
      </div>

      {/* Rating Summary + Breakdown Bars */}
      <div className="mb-4 grid gap-4 border border-border bg-card p-5 sm:grid-cols-12 sm:items-center">
        <div className="flex flex-col items-center justify-center text-center sm:col-span-4 sm:border-r sm:border-border/70 sm:pr-4">
          <p className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            {rating.toFixed(1)}
          </p>
          <div
            className="mt-2 flex items-center gap-0.5"
            aria-label={`${rating} out of 5 stars`}
          >
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                className="size-4 fill-rating-star text-rating-star"
              />
            ))}
          </div>
          <p className="mt-1.5 text-xs font-medium text-muted-foreground">
            Course Rating · {reviewCountLabel.replace(/[()]/g, "")} reviews
          </p>
        </div>

        <div className="space-y-2 sm:col-span-8 sm:pl-2">
          {ratingBreakdown.map((row) => (
            <div key={row.stars} className="flex items-center gap-3 text-xs">
              <span className="flex w-12 shrink-0 items-center gap-1 font-semibold text-foreground">
                <span>{row.stars}</span>
                <Star className="size-3 fill-rating-star text-rating-star" />
              </span>
              <div className="h-2 flex-1 overflow-hidden bg-muted">
                <div
                  className="h-full bg-rating-star transition-all"
                  style={{ width: `${row.percentage}%` }}
                />
              </div>
              <span className="w-9 shrink-0 text-right font-medium text-muted-foreground">
                {row.percentage}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Individual Review Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {reviews.map((review) => (
          <article
            key={review.id}
            className="flex flex-col justify-between border border-border bg-card p-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <img
                    src={review.avatarUrl}
                    alt={review.authorName}
                    className="size-9 shrink-0 rounded-full bg-secondary object-cover"
                    loading="lazy"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-xs font-bold text-foreground">
                      {review.authorName}
                    </h3>
                    <div className="mt-0.5 flex items-center gap-0.5">
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="size-3 fill-rating-star text-rating-star"
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <span className="text-[11px] text-muted-foreground">
                  {review.dateLabel}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                &ldquo;{review.comment}&rdquo;
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
