import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock,
  Download,
  Wallet,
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
  useAdminWithdrawals,
  useReviewAdminWithdrawal,
} from "@/features/admin/useAdminQueries";
import { cn } from "@/lib/utils";
import type { AdminWithdrawalRow } from "@/types/admin.types";

type WithdrawalTab = "all" | "pending" | "processing" | "completed" | "rejected";

export function WithdrawalsManagementPage() {
  const [statusTab, setStatusTab] = useState<WithdrawalTab>("all");
  const [dateRange, setDateRange] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminWithdrawalRow | null>(null);

  const { data, isLoading, isError, refetch } = useAdminWithdrawals({
    status: statusTab === "all" ? undefined : statusTab,
    dateRange: dateRange === "all" ? undefined : dateRange,
    page,
  });

  const reviewMutation = useReviewAdminWithdrawal();

  const items = data?.items ?? [];
  const stats = data?.stats;
  const activeItem = selected ?? items[0] ?? null;

  const handleDecision = (decision: "completed" | "rejected") => {
    if (!activeItem) {
      return;
    }
    reviewMutation.mutate(
      { withdrawalId: activeItem.id, decision },
      {
        onSuccess: () => {
          toast.success(
            `Withdrawal ${activeItem.reference} marked as ${decision}.`
          );
          setSelected(null);
        },
        onError: () => {
          toast.error("Failed to update withdrawal request.");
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
              Withdrawals
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Manage withdrawal requests from educators.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Admin withdrawals illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Total Withdrawals"
          value={
            stats ? `$${stats.totalWithdrawalsAmount.toFixed(2)}` : "$0.00"
          }
          icon={Wallet}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-primary"
        />
        <StatsCard
          label="Pending Requests"
          value={String(stats?.pendingCount ?? 0)}
          icon={Clock}
          iconBgClass="bg-violet-50"
          iconColorClass="text-violet-600"
        />
        <StatsCard
          label="Completed"
          value={String(stats?.completedCount ?? 0)}
          icon={CheckCircle2}
          iconBgClass="bg-emerald-50"
          iconColorClass="text-emerald-600"
        />
        <StatsCard
          label="Rejected"
          value={String(stats?.rejectedCount ?? 0)}
          icon={XCircle}
          iconBgClass="bg-rose-50"
          iconColorClass="text-rose-600"
        />
      </div>

      {/* Tabs + Date Range + Export */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: "All Requests" },
              { id: "pending", label: "Pending" },
              { id: "processing", label: "Processing" },
              { id: "completed", label: "Completed" },
              { id: "rejected", label: "Rejected" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={statusTab === t.id}
              onClick={() => {
                setStatusTab(t.id);
                setPage(1);
              }}
              className={cn(
                "border px-3 py-2 text-xs font-semibold transition-colors",
                statusTab === t.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-white text-muted-foreground hover:text-foreground"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Date range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="h-9 border border-border bg-white px-3 text-xs font-semibold text-foreground"
          >
            <option value="all">All Dates</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>

          <Button
            type="button"
            variant="outline"
            disabled={items.length === 0}
            className="h-9 rounded-none px-4 text-xs font-semibold"
          >
            <Download className="size-3.5" />
            <span>Export</span>
          </Button>
        </div>
      </div>

      {/* Split: Table + Withdrawal Details */}
      {isLoading ? (
        <LoadingState message="Loading withdrawal requests..." />
      ) : isError ? (
        <ErrorState
          title="Unable to load withdrawals"
          description="Connect GET /api/v1/admin/withdrawals on the backend to review and process educator payouts."
          onRetry={() => void refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No withdrawal requests"
          description="Educator withdrawal requests will appear here for approval."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="overflow-x-auto border border-border bg-white">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead className="border-b border-border bg-surface-subtle/60 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="p-3.5">Educator</th>
                    <th className="p-3.5">Amount</th>
                    <th className="p-3.5">Method</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Requested</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {items.map((wd) => (
                    <tr
                      key={wd.id}
                      onClick={() => setSelected(wd)}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-muted/30",
                        activeItem?.id === wd.id && "bg-primary-soft/40"
                      )}
                    >
                      <td className="p-3.5">
                        <p className="font-bold text-foreground">
                          {wd.educatorName}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {wd.educatorEmail}
                        </p>
                      </td>
                      <td className="p-3.5 font-semibold text-foreground">
                        ${wd.amount.toFixed(2)}
                      </td>
                      <td className="p-3.5">{wd.method}</td>
                      <td className="p-3.5 capitalize">{wd.status}</td>
                      <td className="p-3.5 text-muted-foreground">
                        {wd.requestedAt}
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
          </div>

          <aside className="lg:col-span-4">
            {activeItem && (
              <div className="border border-border bg-white p-5">
                <h2 className="text-sm font-semibold text-foreground">
                  Withdrawal Details
                </h2>

                <div className="mt-4 text-center">
                  <span className="inline-block bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                    {activeItem.status}
                  </span>
                  <p className="mt-2 text-2xl font-semibold text-foreground">
                    ${activeItem.amount.toFixed(2)}
                  </p>
                </div>

                <dl className="mt-4 divide-y divide-border/70 text-xs">
                  <div className="flex justify-between py-2">
                    <dt className="text-muted-foreground">Transaction ID</dt>
                    <dd className="font-mono font-bold">
                      {activeItem.reference}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-muted-foreground">Educator</dt>
                    <dd className="font-bold">{activeItem.educatorName}</dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-muted-foreground">Method</dt>
                    <dd>{activeItem.method}</dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-muted-foreground">Requested</dt>
                    <dd>{activeItem.requestedAt}</dd>
                  </div>
                </dl>

                {activeItem.status === "pending" && (
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      disabled={reviewMutation.isPending}
                      onClick={() => handleDecision("completed")}
                      className="h-9 rounded-none bg-primary text-xs font-semibold text-primary-foreground"
                    >
                      <Check className="size-3.5" />
                      <span>Approve</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={reviewMutation.isPending}
                      onClick={() => handleDecision("rejected")}
                      className="h-9 rounded-none text-xs font-semibold"
                    >
                      <X className="size-3.5" />
                      <span>Reject</span>
                    </Button>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
