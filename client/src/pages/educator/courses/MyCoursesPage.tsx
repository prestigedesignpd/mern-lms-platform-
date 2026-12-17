import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpen,
  Clock,
  DollarSign,
  Edit3,
  Eye,
  PlayCircle,
  Plus,
  Send,
  Settings,
  Star,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/Pagination";
import { cn } from "@/lib/utils";
import {
  courseService,
  formatDurationSeconds,
} from "@/services/course.service";

type CourseStatusFilter =
  | "all"
  | "Published"
  | "Pending Review"
  | "Draft"
  | "Rejected";
const PER_PAGE = 6;

function mapCourseStatus(
  status?: "draft" | "pending" | "published" | "rejected"
): Exclude<CourseStatusFilter, "all"> {
  if (status === "published") return "Published";
  if (status === "pending") return "Pending Review";
  if (status === "rejected") return "Rejected";
  return "Draft";
}

export function MyCoursesPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<CourseStatusFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const coursesQuery = useQuery({
    queryKey: ["educator-my-courses"],
    queryFn: () => courseService.getEducatorCourses(),
  });

  const submitMutation = useMutation({
    mutationFn: (id: string) => courseService.submitCourseForReview(id),
    onSuccess: async (_res, _id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["educator-my-courses"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-courses"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-approvals"] }),
      ]);
    },
  });

  const courses = useMemo(
    () =>
      (coursesQuery.data ?? []).map((doc) => ({
        id: doc._id,
        slug: doc.slug,
        title: doc.title,
        description: doc.description ?? doc.subtitle ?? "",
        thumbnailUrl:
          doc.thumbnailUrl ||
          "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
        status: mapCourseStatus(doc.status),
        studentsCount: doc.studentsCount ?? 0,
        lessonsCount: doc.lessonsCount ?? 0,
        durationLabel: formatDurationSeconds(doc.durationSeconds ?? 0),
        rating: doc.ratingAverage ?? 0,
        price: doc.price ?? 0,
      })),
    [coursesQuery.data]
  );

  const totalStudents = useMemo(
    () => courses.reduce((sum, c) => sum + c.studentsCount, 0),
    [courses]
  );

  const averageRating = useMemo(() => {
    const rated = courses.filter((c) => c.rating > 0);
    if (rated.length === 0) return "0.0";
    const avg = rated.reduce((sum, c) => sum + c.rating, 0) / rated.length;
    return avg.toFixed(1);
  }, [courses]);

  const counts = useMemo(
    () => ({
      all: courses.length,
      published: courses.filter((c) => c.status === "Published").length,
      pending: courses.filter((c) => c.status === "Pending Review").length,
      draft: courses.filter((c) => c.status === "Draft").length,
    }),
    [courses]
  );

  const filtered =
    statusFilter === "all"
      ? courses
      : courses.filter((c) => c.status === statusFilter);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PER_PAGE,
    safePage * PER_PAGE
  );

  const handlePublish = async (id: string, title: string) => {
    try {
      await submitMutation.mutateAsync(id);
      toast.success(`"${title}" submitted for Admin approval!`);
    } catch {
      toast.error("Unable to submit course for review right now.");
    }
  };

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
              Manage your courses, track performance, and grow your audience.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Educator courses illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Total Courses"
          value={String(courses.length)}
          icon={BookOpen}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-primary"
        />
        <StatsCard
          label="Total Students"
          value={String(totalStudents)}
          icon={Users}
          iconBgClass="bg-violet-50"
          iconColorClass="text-violet-600"
        />
        <StatsCard
          label="Total Earnings"
          value="$0.00"
          icon={DollarSign}
          iconBgClass="bg-sky-50"
          iconColorClass="text-sky-600"
        />
        <StatsCard
          label="Average Rating"
          value={averageRating}
          icon={Star}
          iconBgClass="bg-amber-50"
          iconColorClass="text-amber-500"
        />
      </div>

      {/* Filter Tabs + Create New Course */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: `All Courses (${counts.all})` },
              { id: "Published", label: `Published (${counts.published})` },
              {
                id: "Pending Review",
                label: `Pending (${counts.pending})`,
              },
              { id: "Draft", label: `Draft (${counts.draft})` },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setStatusFilter(tab.id);
                  setCurrentPage(1);
                }}
                className={cn(
                  "border px-3.5 py-2 text-xs font-semibold transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-white text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <Button
          render={<Link to="/educator/courses/new" />}
          className="h-10 w-full rounded-none bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:w-auto"
        >
          <span>Create New Course</span>
          <Plus className="size-4" />
        </Button>
      </div>

      {/* Courses Grid */}
      {coursesQuery.isLoading ? (
        <LoadingState message="Loading your courses..." />
      ) : coursesQuery.isError ? (
        <ErrorState
          description="Unable to load your courses."
          onRetry={() => coursesQuery.refetch()}
        />
      ) : paginated.length === 0 ? (
        <EmptyState
          title="No courses yet"
          description="Create your first course, add lessons, and submit it for Admin approval."
        />
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
        {paginated.map((course) => (
          <article
            key={course.id}
            className="flex flex-col justify-between border border-border bg-white p-4 transition-colors hover:border-foreground/30"
          >
            <div>
              <div className="flex items-start gap-3">
                <img
                  src={course.thumbnailUrl}
                  alt={course.title}
                  className="aspect-[4/3] w-24 shrink-0 object-cover"
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                      course.status === "Published"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-700"
                    )}
                  >
                    <span className="size-1.5 rounded-full bg-current" />
                    {course.status}
                  </span>

                  <h2 className="mt-1.5 line-clamp-2 text-sm font-semibold text-foreground">
                    <Link
                      to={`/educator/courses/${course.slug}/curriculum`}
                      className="hover:text-primary"
                    >
                      {course.title}
                    </Link>
                  </h2>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                    {course.description}
                  </p>
                </div>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-4 border-t border-border/70 pt-3 text-[11px] font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Users className="size-3.5 text-primary" />
                  {course.studentsCount}
                </span>
                <span className="inline-flex items-center gap-1">
                  <PlayCircle className="size-3.5 text-primary" />
                  {course.lessonsCount} lessons
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3.5" />
                  {course.durationLabel}
                </span>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2">
              {course.status === "Draft" ? (
                <>
                  <Button
                    variant="outline"
                    render={<Link to={`/educator/courses/${course.slug}/edit`} />}
                    className="h-9 rounded-none text-xs font-semibold"
                  >
                    <Edit3 className="size-3.5" />
                    <span>Edit Course</span>
                  </Button>
                  <Button
                    type="button"
                    onClick={() => handlePublish(course.id, course.title)}
                    className="h-9 rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                  >
                    <Send className="size-3.5" />
                    <span>Publish</span>
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    render={<Link to={`/courses/${course.slug}`} />}
                    className="h-9 rounded-none text-xs font-semibold"
                  >
                    <Eye className="size-3.5" />
                    <span>View Details</span>
                  </Button>
                  <Button
                    render={
                      <Link to={`/educator/courses/${course.slug}/curriculum`} />
                    }
                    className="h-9 rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                  >
                    <Settings className="size-3.5" />
                    <span>Manage</span>
                    <ArrowRight className="size-3" />
                  </Button>
                </>
              )}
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
    </div>
  );
}
