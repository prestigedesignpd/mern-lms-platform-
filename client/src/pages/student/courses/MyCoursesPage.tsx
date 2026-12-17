import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Award,
  Clock,
  GraduationCap,
  LayoutGrid,
  List,
  Play,
  PlayCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/Pagination";
import { cn } from "@/lib/utils";
import { courseService } from "@/services/course.service";
import type { EnrolledCourseItem } from "@/types/student.types";

type StatusTab = "all" | "In Progress" | "Completed" | "Not Started";
type SortOption = "latest" | "progress-desc" | "title";

const COURSES_PER_PAGE = 6;

const STATUS_BADGE_CLASSES: Record<EnrolledCourseItem["status"], string> = {
  "In Progress": "bg-primary-soft text-primary",
  Completed: "bg-emerald-50 text-emerald-700",
  "Not Started": "bg-slate-100 text-slate-700",
};

export function MyCoursesPage() {
  const enrolledQuery = useQuery({
    queryKey: ["student-enrolled-courses"],
    queryFn: () => courseService.getEnrolledCourses(),
  });
  const enrolledCourses = useMemo(
    () => enrolledQuery.data ?? [],
    [enrolledQuery.data]
  );
  const [statusTab, setStatusTab] = useState<StatusTab>("all");
  const [sortBy, setSortBy] = useState<SortOption>("latest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);

  const counts = useMemo(() => {
    return {
      all: enrolledCourses.length,
      inProgress: enrolledCourses.filter((c) => c.status === "In Progress")
        .length,
      completed: enrolledCourses.filter((c) => c.status === "Completed").length,
      notStarted: enrolledCourses.filter((c) => c.status === "Not Started")
        .length,
    };
  }, [enrolledCourses]);

  const filtered = useMemo(() => {
    const list =
      statusTab === "all"
        ? enrolledCourses
        : enrolledCourses.filter((c) => c.status === statusTab);

    const sorted = [...list];
    if (sortBy === "progress-desc") {
      sorted.sort((a, b) => b.progressPercent - a.progressPercent);
    } else if (sortBy === "title") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    }
    return sorted;
  }, [enrolledCourses, statusTab, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / COURSES_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * COURSES_PER_PAGE,
    safePage * COURSES_PER_PAGE
  );

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              My Courses
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Access and manage your enrolled courses.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroLearningIllustration}
              alt="My courses illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* Filter Tabs & Sort Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter enrolled courses"
          className="flex flex-wrap gap-1.5"
        >
          {(
            [
              { id: "all", label: `All Courses (${counts.all})` },
              {
                id: "In Progress",
                label: `In Progress (${counts.inProgress})`,
              },
              { id: "Completed", label: `Completed (${counts.completed})` },
              {
                id: "Not Started",
                label: `Not Started (${counts.notStarted})`,
              },
            ] as const
          ).map((tab) => {
            const active = statusTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setStatusTab(tab.id);
                  setCurrentPage(1);
                }}
                className={cn(
                  "border px-3.5 py-2 text-xs font-semibold transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-white text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2.5 lg:justify-end">
          <select
            aria-label="Sort courses"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-9 border border-border bg-white px-3 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
          >
            <option value="latest">Sort by: Latest Enrolled</option>
            <option value="progress-desc">Sort by: Progress</option>
            <option value="title">Sort by: Title</option>
          </select>

          <div className="flex border border-border bg-white">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={cn(
                "inline-flex size-9 items-center justify-center",
                viewMode === "grid"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LayoutGrid className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={cn(
                "inline-flex size-9 items-center justify-center",
                viewMode === "list"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <List className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Course Cards Grid */}
      {enrolledQuery.isLoading ? (
        <LoadingState message="Loading your enrolled courses..." />
      ) : enrolledQuery.isError ? (
        <ErrorState
          description="Unable to load your enrolled courses."
          onRetry={() => enrolledQuery.refetch()}
        />
      ) : paginated.length === 0 ? (
        <EmptyState
          title="No enrolled courses found"
          description="Enroll in a published course from the catalog to begin learning."
        />
      ) : (
        <div
          className={cn(
            "grid gap-3.5",
            viewMode === "grid"
              ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
              : "grid-cols-1"
          )}
        >
        {paginated.map((course) => (
          <article
            key={course.id}
            className="flex flex-col justify-between border border-border bg-white p-3.5 transition-colors hover:border-foreground/30"
          >
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to={`/student/learn/${course.slug}`}
                className="aspect-[16/10] w-full shrink-0 overflow-hidden bg-muted sm:w-28"
              >
                <img
                  src={course.thumbnailUrl}
                  alt={course.title}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </Link>

              <div className="min-w-0 flex-1 space-y-1.5">
                <span
                  className={cn(
                    "inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                    STATUS_BADGE_CLASSES[course.status]
                  )}
                >
                  {course.status}
                </span>

                <h2 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">
                  <Link
                    to={`/student/learn/${course.slug}`}
                    className="hover:text-primary"
                  >
                    {course.title}
                  </Link>
                </h2>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <img
                    src={course.instructorAvatarUrl}
                    alt={course.instructorName}
                    className="size-4 rounded-full bg-secondary object-cover"
                  />
                  <span className="truncate">{course.instructorName}</span>
                </div>

                <div className="flex items-center gap-2 pt-0.5">
                  <div className="h-1.5 flex-1 overflow-hidden bg-muted">
                    <div
                      className={cn(
                        "h-full transition-all",
                        course.status === "Completed"
                          ? "bg-emerald-600"
                          : "bg-primary"
                      )}
                      style={{ width: `${course.progressPercent}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-foreground">
                    {course.progressPercent}%
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <PlayCircle className="size-3 text-primary" />
                    {course.completedLessons} / {course.totalLessons} Lessons
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3" />
                    {course.durationLabel}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2 border-t border-border/70 pt-3">
              {course.status === "Completed" ? (
                <Button
                  variant="outline"
                  render={
                    <Link
                      to={`/student/certificates/${
                        course.certificateId ?? "cert-1"
                      }`}
                    />
                  }
                  className="h-9 rounded-none text-xs font-bold text-primary hover:bg-primary-soft"
                >
                  <Award className="size-3.5" />
                  <span>View Certificate</span>
                </Button>
              ) : (
                <Button
                  render={<Link to={`/student/learn/${course.slug}`} />}
                  className="h-9 rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                  <Play className="size-3 fill-current" />
                  <span>
                    {course.status === "Not Started"
                      ? "Start Course"
                      : "Continue Learning"}
                  </span>
                </Button>
              )}

              <Button
                variant="outline"
                render={<Link to={`/courses/${course.slug}`} />}
                className="h-9 rounded-none text-xs font-semibold"
              >
                View Details
              </Button>
            </div>
          </article>
        ))}
        </div>
      )}

      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-xs text-muted-foreground">
          Showing 1–{paginated.length} of {filtered.length} courses
        </p>
        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Bottom CTA Strip */}
      <section className="flex flex-col items-start justify-between gap-4 border border-primary/15 bg-surface-lavender/70 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center bg-white text-primary">
            <GraduationCap className="size-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Ready to learn more?
            </h2>
            <p className="text-xs text-muted-foreground">
              Explore our latest courses and continue building your skills.
            </p>
          </div>
        </div>
        <Button
          render={<Link to="/courses" />}
          className="h-9 w-full shrink-0 rounded-none bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:w-auto"
        >
          <span>Browse All Courses</span>
          <ArrowRight className="size-3.5" />
        </Button>
      </section>
    </div>
  );
}
