import { ArrowUpRight, BookOpen, Star, Users } from "lucide-react";
import { Link } from "react-router-dom";

import type { InstructorCardItem } from "@/types/public.types";

interface InstructorCardProps {
  instructor: InstructorCardItem;
}

export function InstructorCard({ instructor }: InstructorCardProps) {
  return (
    <Link
      to={`/instructors/${instructor.slug}`}
      className="group flex flex-col justify-between rounded-none border border-border bg-card p-5 transition-colors duration-150 hover:border-foreground/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <img
            src={instructor.avatarUrl}
            alt={instructor.name}
            className="size-14 shrink-0 rounded-full bg-secondary object-cover ring-2 ring-primary/15"
            loading="lazy"
          />
          <span className="inline-flex items-center gap-1 bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-800 border border-amber-200/70">
            <Star className="size-3 fill-rating-star text-rating-star" />
            {instructor.rating.toFixed(1)}
          </span>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-base font-bold text-foreground transition-colors group-hover:text-primary">
              {instructor.name}
            </h3>
            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
          </div>
          <p className="text-xs font-semibold text-primary">{instructor.role}</p>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {instructor.specialty}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/70 pt-3 text-[11px] font-medium text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Users className="size-3.5" />
          {instructor.studentsLabel}
        </span>
        <span className="inline-flex items-center gap-1">
          <BookOpen className="size-3.5" />
          {instructor.coursesCount} courses
        </span>
      </div>
    </Link>
  );
}
