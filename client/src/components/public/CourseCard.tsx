import { ArrowRight, Award, CheckCircle2, Clock, Play, Star, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";
import type { CourseBadgeVariant, CourseCardItem } from "@/types/public.types";

const BADGE_CLASSES: Record<CourseBadgeVariant, string> = {
  bestseller: "bg-badge-bestseller-bg text-badge-bestseller-fg",
  new: "bg-badge-new-bg text-badge-new-fg",
  popular: "bg-badge-popular-bg text-badge-popular-fg",
  "top-rated": "bg-badge-top-rated-bg text-badge-top-rated-fg",
};

const LEVEL_CLASSES: Record<CourseCardItem["level"], string> = {
  Beginner: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
  Intermediate: "bg-indigo-50 text-indigo-700 border border-indigo-200/70",
  Advanced: "bg-amber-50 text-amber-800 border border-amber-200/70",
};

interface CourseCardProps {
  course: CourseCardItem;
}

export function CourseCard({ course }: CourseCardProps) {
  const { t } = useTranslation();
  const enrollmentStatus = course.enrollment?.status ?? "not_enrolled";
  const progressPercent = Math.min(
    100,
    Math.max(0, course.enrollment?.progressPercent ?? 0)
  );
  const priceLabel =
    course.price <= 0 ? t("course.free") : `$${course.price.toFixed(2)}`;

  return (
    <article className="group flex flex-col rounded-none border border-border bg-card transition-colors duration-150 hover:border-slate-400">
      <Link
        to={`/courses/${course.slug}`}
        className="relative block aspect-[16/9] w-full overflow-hidden rounded-none bg-slate-100"
      >
        <img
          src={course.thumbnailUrl}
          alt={course.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />
        {course.badge && (
          <span
            className={cn(
              "absolute left-2.5 top-2.5 inline-flex items-center rounded-none px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider",
              BADGE_CLASSES[course.badge.variant]
            )}
          >
            {course.badge.label}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
            {course.category.replace("-", " ")}
          </span>
          <span
            className={cn(
              "rounded-none px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider",
              LEVEL_CLASSES[course.level]
            )}
          >
            {course.level}
          </span>
        </div>

        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 transition-colors group-hover:text-primary">
          <Link to={`/courses/${course.slug}`}>{course.title}</Link>
        </h3>

        <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
          <div className="flex min-w-0 items-center gap-1.5">
            <img
              src={course.instructor.avatarUrl}
              alt={course.instructor.name}
              className="size-5 shrink-0 rounded-full bg-secondary object-cover"
              loading="lazy"
            />
            <span className="truncate text-xs text-slate-500">
              {course.instructor.name}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Star className="size-3 fill-rating-star text-rating-star" />
            <span className="font-medium text-slate-800">
              {course.rating.toFixed(1)}
            </span>
            <span className="text-[11px] text-slate-400">
              {course.reviewCountLabel}
            </span>
          </div>
        </div>

        <div className="mt-2.5 flex items-center gap-3 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3" />
            {course.durationLabel}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="size-3" />
            {course.studentsLabel}
          </span>
        </div>

        {/* Thin progress bar when course is in progress */}
        {enrollmentStatus === "in_progress" && (
          <div className="mt-3 h-1 w-full overflow-hidden bg-slate-100">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}

        {/* Action Footer */}
        <div className="mt-3 mt-auto flex items-center justify-between gap-2 border-t border-border/70 pt-2.5">
          {enrollmentStatus === "completed" ? (
            <>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="size-3.5 text-emerald-600" />
                {t("course.completed")}
              </span>
              <Link
                to={
                  course.enrollment?.certificateId
                    ? `/student/certificates/${course.enrollment.certificateId}`
                    : `/student/learn/${course.slug}`
                }
                className="inline-flex items-center gap-1 border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 transition-colors hover:bg-emerald-100"
              >
                <Award className="size-3" />
                <span>
                  {course.enrollment?.certificateId
                    ? t("course.certificate")
                    : t("course.rewatch")}
                </span>
              </Link>
            </>
          ) : enrollmentStatus === "in_progress" ? (
            <>
              <span className="text-xs font-medium text-slate-600">
                {t("course.percentComplete", { percent: progressPercent })}
              </span>
              <Link
                to={`/student/learn/${course.slug}`}
                className="inline-flex items-center gap-1 bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                <Play className="size-3 fill-current" />
                <span>{t("course.continue")}</span>
              </Link>
            </>
          ) : (
            <>
              <span className="bg-indigo-50 px-2 py-0.5 text-sm font-semibold tracking-tight text-primary">
                {priceLabel}
              </span>
              <Link
                to={`/courses/${course.slug}`}
                className="inline-flex items-center gap-1 border border-primary/30 bg-white px-2.5 py-1 text-[11px] font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <span>{t("course.enroll")}</span>
                <ArrowRight className="size-3" />
              </Link>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
