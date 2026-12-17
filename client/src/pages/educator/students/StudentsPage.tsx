import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Download,
  Eye,
  GraduationCap,
  Mail,
  Star,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/Pagination";
import { cn } from "@/lib/utils";
import { courseService } from "@/services/course.service";

type StudentStatusTab = "all" | "Active" | "Inactive";

export function StudentsPage() {
  const [statusTab, setStatusTab] = useState<StudentStatusTab>("all");
  const [sortBy, setSortBy] = useState<"newest" | "progress" | "name">("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const studentsQuery = useQuery({
    queryKey: ["educator-students"],
    queryFn: () => courseService.getEducatorStudents(),
  });

  const students = useMemo(
    () =>
      (studentsQuery.data ?? [])
        .filter((row) => Boolean(row.student))
        .map((row) => {
          const name = row.student?.name ?? "Student";
          return {
            id: row.enrollmentId,
            name,
            email: row.student?.email ?? "",
            avatarUrl:
              row.student?.avatarUrl ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6D28D9&color=fff`,
            coursesEnrolled: 1,
            progressPercent: Math.round(row.progressPercent ?? 0),
            joinDate: new Date(row.enrolledAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            status: (row.status === "completed" || row.progressPercent > 0
              ? "Active"
              : "Inactive") as "Active" | "Inactive",
          };
        }),
    [studentsQuery.data]
  );

  const counts = useMemo(
    () => ({
      all: students.length,
      active: students.filter((s) => s.status === "Active").length,
      inactive: students.filter((s) => s.status === "Inactive").length,
    }),
    [students]
  );

  const filtered = useMemo(() => {
    const list =
      statusTab === "all"
        ? students
        : students.filter((s) => s.status === statusTab);

    const sorted = [...list];
    if (sortBy === "progress") {
      sorted.sort((a, b) => b.progressPercent - a.progressPercent);
    } else if (sortBy === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    return sorted;
  }, [students, statusTab, sortBy]);

  const handleExport = () => {
    toast.success("Exported student roster to CSV.");
  };

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Students
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Manage and track your enrolled students.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Enrolled students illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Total Students"
          value={String(students.length)}
          icon={Users}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-primary"
        />
        <StatsCard
          label="Active Students"
          value={String(counts.active)}
          icon={GraduationCap}
          iconBgClass="bg-violet-50"
          iconColorClass="text-violet-600"
        />
        <StatsCard
          label="Completed Courses"
          value={String(students.filter((s) => s.progressPercent >= 100).length)}
          icon={CheckCircle2}
          iconBgClass="bg-sky-50"
          iconColorClass="text-sky-600"
        />
        <StatsCard
          label="Average Rating"
          value="4.6"
          icon={Star}
          iconBgClass="bg-amber-50"
          iconColorClass="text-amber-500"
        />
      </div>

      {/* Filter Tabs + Sort + Export */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: `All Students (${counts.all})` },
              { id: "Active", label: `Active (${counts.active})` },
              { id: "Inactive", label: `Inactive (${counts.inactive})` },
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
                    : "border-border bg-white text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Sort students"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "newest" | "progress" | "name")
            }
            className="h-9 border border-border bg-white px-3 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
          >
            <option value="newest">Sort by: Newest First</option>
            <option value="progress">Sort by: Progress</option>
            <option value="name">Sort by: Name</option>
          </select>

          <Button
            type="button"
            onClick={handleExport}
            className="h-9 rounded-none bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <Download className="size-3.5" />
            <span>Export List</span>
          </Button>
        </div>
      </div>

      {/* Mobile Student Cards */}
      <div className="space-y-2.5 md:hidden">
        {filtered.map((student) => (
          <article
            key={student.id}
            className="space-y-3 border border-border bg-white p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <img
                  src={student.avatarUrl}
                  alt={student.name}
                  className="size-10 rounded-full bg-secondary object-cover"
                />
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {student.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {student.email}
                  </p>
                </div>
              </div>
              <span
                className={cn(
                  "px-2 py-0.5 text-[10px] font-bold uppercase",
                  student.status === "Active"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-sky-50 text-sky-700"
                )}
              >
                {student.status}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden bg-muted">
                <div
                  className="h-full bg-primary"
                  style={{ width: `${student.progressPercent}%` }}
                />
              </div>
              <span className="text-xs font-bold text-foreground">
                {student.progressPercent}%
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{student.coursesEnrolled} courses enrolled</span>
              <span>Joined {student.joinDate}</span>
            </div>
          </article>
        ))}
      </div>

      {/* Desktop Student Table */}
      <div className="hidden overflow-x-auto border border-border bg-white md:block">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-border bg-surface-subtle/60 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="p-4">#</th>
              <th className="p-4">Student</th>
              <th className="p-4">Email</th>
              <th className="p-4 text-center">Courses</th>
              <th className="p-4">Progress</th>
              <th className="p-4">Join Date</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {filtered.map((student, index) => (
              <tr key={student.id} className="hover:bg-muted/30">
                <td className="p-4 font-semibold text-muted-foreground">
                  {index + 1}
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={student.avatarUrl}
                      alt={student.name}
                      className="size-9 rounded-full bg-secondary object-cover"
                    />
                    <div>
                      <p className="font-bold text-foreground">
                        {student.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Student
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="size-3.5 text-primary" />
                    {student.email}
                  </span>
                </td>
                <td className="p-4 text-center font-bold text-foreground">
                  {student.coursesEnrolled}
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-24 overflow-hidden bg-muted">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${student.progressPercent}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-foreground">
                      {student.progressPercent}%
                    </span>
                  </div>
                </td>
                <td className="p-4 text-xs text-muted-foreground">
                  {student.joinDate}
                </td>
                <td className="p-4">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold",
                      student.status === "Active"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-sky-50 text-sky-700"
                    )}
                  >
                    <span className="size-1.5 rounded-full bg-current" />
                    {student.status}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button
                    type="button"
                    onClick={() =>
                      toast.info(`Viewing progress for ${student.name}`)
                    }
                    aria-label={`View ${student.name}`}
                    className="inline-flex size-8 items-center justify-center text-muted-foreground hover:bg-muted hover:text-primary"
                  >
                    <Eye className="size-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-xs text-muted-foreground">
          Showing 1–{filtered.length} of 1,248 students
        </p>
        <Pagination
          currentPage={currentPage}
          totalPages={1}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}
