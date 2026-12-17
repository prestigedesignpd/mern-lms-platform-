import { useState, type FormEvent } from "react";
import {
  BarChart2,
  CheckCircle2,
  Clock,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/Pagination";
import {
  useAdminApprovals,
  useReviewCourseApproval,
} from "@/features/admin/useAdminQueries";
import { cn } from "@/lib/utils";
import type { AdminCourseRow } from "@/types/admin.types";

type ApprovalTab = "all" | "pending" | "approved" | "rejected";

export function CourseApprovalPage() {
  const [tab, setTab] = useState<ApprovalTab>("pending");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reviewingCourse, setReviewingCourse] = useState<AdminCourseRow | null>(
    null
  );
  const [rejectionReason, setRejectionReason] = useState("");

  const { data, isLoading, isError, refetch } = useAdminApprovals({
    status: tab === "all" ? undefined : tab,
    search: appliedSearch || undefined,
    page,
  });

  const reviewMutation = useReviewCourseApproval();

  const items = data?.items ?? [];
  const stats = data?.stats;

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const handleDecision = (decision: "approved" | "rejected") => {
    if (!reviewingCourse) {
      return;
    }
    if (decision === "rejected" && !rejectionReason.trim()) {
      toast.error("Please provide a rejection reason for the educator.");
      return;
    }

    reviewMutation.mutate(
      {
        courseId: reviewingCourse.id,
        decision,
        reason: decision === "rejected" ? rejectionReason.trim() : undefined,
      },
      {
        onSuccess: () => {
          toast.success(
            `Course "${reviewingCourse.title}" ${decision}.`
          );
          setReviewingCourse(null);
          setRejectionReason("");
        },
        onError: () => {
          toast.error("Failed to submit review decision.");
        },
      }
    );
  };

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Course Approvals
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Review and approve pending courses from educators.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Course approvals illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Pending Approvals"
          value={String(stats?.pending ?? 0)}
          icon={Clock}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-primary"
        />
        <StatsCard
          label="Approved Courses"
          value={String(stats?.approved ?? 0)}
          icon={CheckCircle2}
          iconBgClass="bg-emerald-50"
          iconColorClass="text-emerald-600"
        />
        <StatsCard
          label="Rejected Courses"
          value={String(stats?.rejected ?? 0)}
          icon={XCircle}
          iconBgClass="bg-rose-50"
          iconColorClass="text-rose-600"
        />
        <StatsCard
          label="Approval Rate"
          value={`${stats?.approvalRate ?? 0}%`}
          icon={BarChart2}
          iconBgClass="bg-violet-50"
          iconColorClass="text-violet-600"
        />
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "pending", label: `Pending (${stats?.pending ?? 0})` },
              { id: "approved", label: `Approved (${stats?.approved ?? 0})` },
              { id: "rejected", label: `Rejected (${stats?.rejected ?? 0})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => {
                setTab(t.id);
                setPage(1);
              }}
              className={cn(
                "border px-3.5 py-2 text-xs font-semibold transition-colors",
                tab === t.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-white text-muted-foreground hover:text-foreground"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search courses..."
              className="h-9 w-full border border-input bg-white pl-9 pr-3 text-xs focus:border-primary focus:outline-none"
            />
          </div>
          <Button
            type="submit"
            variant="outline"
            className="h-9 rounded-none px-4 text-xs font-semibold"
          >
            Search
          </Button>
        </form>
      </div>

      {/* Approvals List */}
      {isLoading ? (
        <LoadingState message="Loading approval queue..." />
      ) : isError ? (
        <ErrorState
          title="Unable to load course approvals"
          description="Connect GET /api/v1/admin/courses/approvals on the backend to review pending course submissions."
          onRetry={() => void refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No courses in queue"
          description="Pending course submissions from educators will appear here for review."
        />
      ) : (
        <>
          <div className="overflow-x-auto border border-border bg-white">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-border bg-surface-subtle/60 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-4">Course</th>
                  <th className="p-4">Instructor</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Submitted</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {items.map((course) => (
                  <tr key={course.id} className="hover:bg-muted/30">
                    <td className="p-4 font-bold text-foreground">
                      {course.title}
                    </td>
                    <td className="p-4">{course.instructorName}</td>
                    <td className="p-4 capitalize">{course.category}</td>
                    <td className="p-4 text-muted-foreground">
                      {course.submittedAt ?? "—"}
                    </td>
                    <td className="p-4 font-semibold">
                      ${course.price.toFixed(2)}
                    </td>
                    <td className="p-4">
                      <span className="bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                        {course.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Button
                        type="button"
                        onClick={() => setReviewingCourse(course)}
                        className="h-8 rounded-none bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                      >
                        Review
                      </Button>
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

      {/* Review Modal */}
      {reviewingCourse && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          onClick={() => setReviewingCourse(null)}
        >
          <div
            className="w-full max-w-md border border-border bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-sm font-semibold text-foreground">
                Review Course Submission
              </h2>
              <button
                type="button"
                onClick={() => setReviewingCourse(null)}
                aria-label="Close modal"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <p className="font-bold text-foreground">
                {reviewingCourse.title}
              </p>
              <p className="text-muted-foreground">
                Submitted by {reviewingCourse.instructorName}
              </p>

              <div>
                <label
                  htmlFor="rejection-reason"
                  className="mb-1 block font-bold text-foreground"
                >
                  Feedback / Rejection Reason (required if rejecting)
                </label>
                <textarea
                  id="rejection-reason"
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Enter review notes..."
                  className="w-full border border-input bg-surface-subtle p-2.5 text-xs focus:border-primary focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={reviewMutation.isPending}
                  onClick={() => handleDecision("rejected")}
                  className="h-9 rounded-none border-rose-200 text-xs font-bold text-rose-600 hover:bg-rose-50"
                >
                  Reject
                </Button>
                <Button
                  type="button"
                  disabled={reviewMutation.isPending}
                  onClick={() => handleDecision("approved")}
                  className="h-9 rounded-none bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Approve Course
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
