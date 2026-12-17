import { useState, type FormEvent } from "react";
import {
  BookOpen,
  PlayCircle,
  Search,
  Star,
  Users,
} from "lucide-react";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/Pagination";
import { useAdminCourses } from "@/features/admin/useAdminQueries";
import { cn } from "@/lib/utils";

export function CoursesManagementPage() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch } = useAdminCourses({
    search: appliedSearch || undefined,
    category: categoryFilter === "all" ? undefined : categoryFilter,
    status: statusFilter === "all" ? undefined : statusFilter,
    page,
  });

  const courses = data?.items ?? [];
  const stats = data?.stats;

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Manage Courses
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Create, organize, and oversee all courses on your platform.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Manage courses illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Total Courses"
          value={stats ? stats.totalCourses.toLocaleString() : "0"}
          icon={BookOpen}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-primary"
        />
        <StatsCard
          label="Total Students"
          value={stats ? stats.totalStudents.toLocaleString() : "0"}
          icon={Users}
          iconBgClass="bg-violet-50"
          iconColorClass="text-violet-600"
        />
        <StatsCard
          label="Average Rating"
          value={stats ? stats.averageRating.toFixed(1) : "0.0"}
          icon={Star}
          iconBgClass="bg-amber-50"
          iconColorClass="text-amber-500"
        />
        <StatsCard
          label="Completion Rate"
          value={stats ? `${stats.completionRate}%` : "0%"}
          icon={PlayCircle}
          iconBgClass="bg-sky-50"
          iconColorClass="text-sky-600"
        />
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleSearch}
        className="grid gap-2.5 border border-border bg-white p-3 sm:grid-cols-12"
      >
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search courses by title or instructor..."
            className="h-10 w-full border border-input bg-surface-subtle pl-9.5 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <select
            aria-label="Category filter"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs font-semibold text-foreground"
          >
            <option value="all">All Categories</option>
            <option value="programming">Programming</option>
            <option value="design">Design</option>
            <option value="data-science">Data Science</option>
            <option value="marketing">Marketing</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <select
            aria-label="Status filter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs font-semibold text-foreground"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <Button
            type="submit"
            className="h-10 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            Filter
          </Button>
        </div>
      </form>

      {/* Table / States */}
      {isLoading ? (
        <LoadingState message="Loading platform courses..." />
      ) : isError ? (
        <ErrorState
          title="Unable to load courses"
          description="Connect GET /api/v1/admin/courses on the backend to manage platform courses."
          onRetry={() => void refetch()}
        />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses found"
          description="Courses submitted or published on the platform will appear here."
        />
      ) : (
        <>
          <div className="overflow-x-auto border border-border bg-white">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="border-b border-border bg-surface-subtle/60 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-4">Course</th>
                  <th className="p-4">Instructor</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Students</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {courses.map((course) => (
                  <tr key={course.id} className="hover:bg-muted/30">
                    <td className="p-4">
                      <p className="font-bold text-foreground">
                        {course.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {course.description}
                      </p>
                    </td>
                    <td className="p-4 text-foreground">
                      {course.instructorName}
                    </td>
                    <td className="p-4 capitalize">{course.category}</td>
                    <td className="p-4 font-semibold">
                      {course.studentsCount.toLocaleString()}
                    </td>
                    <td className="p-4 font-semibold">
                      {course.rating.toFixed(1)}
                    </td>
                    <td className="p-4 font-semibold text-foreground">
                      ${course.price.toFixed(2)}
                    </td>
                    <td className="p-4">
                      <span
                        className={cn(
                          "px-2 py-0.5 text-[10px] font-bold uppercase",
                          course.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-800"
                        )}
                      >
                        {course.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={data?.page ?? 1}
            totalPages={data?.totalPages ?? 1}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
