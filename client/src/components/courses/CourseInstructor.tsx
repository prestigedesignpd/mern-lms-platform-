import { GraduationCap, Star } from "lucide-react";
import { Link } from "react-router-dom";

interface CourseInstructorProps {
  name: string;
  role: string;
  bio: string;
  avatarUrl: string;
  rating: number;
  reviewsLabel: string;
  studentsLabel: string;
}

export function CourseInstructor({
  name,
  role,
  bio,
  avatarUrl,
  rating,
  reviewsLabel,
  studentsLabel,
}: CourseInstructorProps) {
  const slug = name.toLowerCase().replace(/\s+/g, "-");

  return (
    <section
      id="instructor"
      className="scroll-mt-24 border-t border-border/70 py-8 sm:py-10"
    >
      <h2 className="mb-5 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
        Meet Your Instructor
      </h2>

      <div className="flex flex-col gap-5 border border-border bg-card p-5 sm:flex-row sm:items-center">
        <img
          src={avatarUrl}
          alt={name}
          className="size-24 shrink-0 border border-border bg-secondary object-cover sm:size-28"
          loading="lazy"
        />

        <div className="min-w-0 space-y-2">
          <div>
            <Link
              to={`/instructors/${slug}`}
              className="text-lg font-extrabold text-foreground transition-colors hover:text-primary"
            >
              {name}
            </Link>
            <p className="text-xs font-semibold text-primary">{role}</p>
          </div>

          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {bio}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
              <Star className="size-3.5 fill-rating-star text-rating-star" />
              <span>{rating.toFixed(1)}</span>
              <span className="font-normal text-muted-foreground">
                {reviewsLabel}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
              <GraduationCap className="size-4 text-primary" />
              <span>{studentsLabel}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
