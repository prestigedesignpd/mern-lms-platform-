import { useState } from "react";
import {
  ArrowLeftRight,
  DollarSign,
  Download,
  ShoppingCart,
  Wallet,
} from "lucide-react";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/Pagination";
import { useAdminTransactions } from "@/features/admin/useAdminQueries";
import { cn } from "@/lib/utils";
import type { AdminTransactionRow } from "@/types/admin.types";

type TransactionTab = "all" | "sale" | "withdrawal" | "refund" | "other";

export function TransactionsPage() {
  const [typeTab, setTypeTab] = useState<TransactionTab>("all");
  const [dateRange, setDateRange] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminTransactionRow | null>(null);

  const { data, isLoading, isError, refetch } = useAdminTransactions({
    type: typeTab === "all" ? undefined : typeTab,
    dateRange: dateRange === "all" ? undefined : dateRange,
    page,
  });

  const items = data?.items ?? [];
  const stats = data?.stats;
  const activeItem = selected ?? items[0] ?? null;

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Transactions
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              View and manage all platform transactions.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Transactions illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Total Revenue"
          value={stats ? `$${stats.totalRevenue.toFixed(2)}` : "$0.00"}
          icon={DollarSign}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-primary"
        />
        <StatsCard
          label="Total Sales"
          value={stats ? stats.totalSales.toLocaleString() : "0"}
          icon={ShoppingCart}
          iconBgClass="bg-violet-50"
          iconColorClass="text-violet-600"
        />
        <StatsCard
          label="Total Withdrawals"
          value={stats ? `$${stats.totalWithdrawals.toFixed(2)}` : "$0.00"}
          icon={Wallet}
          iconBgClass="bg-sky-50"
          iconColorClass="text-sky-600"
        />
        <StatsCard
          label="Net Balance"
          value={stats ? `$${stats.netBalance.toFixed(2)}` : "$0.00"}
          icon={ArrowLeftRight}
          iconBgClass="bg-emerald-50"
          iconColorClass="text-emerald-600"
        />
      </div>

      {/* Tabs + Controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: "All Transactions" },
              { id: "sale", label: "Sales" },
              { id: "withdrawal", label: "Withdrawals" },
              { id: "refund", label: "Refunds" },
              { id: "other", label: "Others" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={typeTab === t.id}
              onClick={() => {
                setTypeTab(t.id);
                setPage(1);
              }}
              className={cn(
                "border px-3 py-2 text-xs font-semibold transition-colors",
                typeTab === t.id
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

      {/* Split: Table + Transaction Details */}
      {isLoading ? (
        <LoadingState message="Loading transactions..." />
      ) : isError ? (
        <ErrorState
          title="Unable to load transactions"
          description="Connect GET /api/v1/admin/transactions on the backend to inspect platform payments, refunds, and payouts."
          onRetry={() => void refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="No transactions recorded"
          description="Verified course sales, refunds, and educator withdrawals will appear here."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="overflow-x-auto border border-border bg-white">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead className="border-b border-border bg-surface-subtle/60 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="p-3.5">Type</th>
                    <th className="p-3.5">User</th>
                    <th className="p-3.5">Amount</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Date</th>
                    <th className="p-3.5">Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {items.map((txn) => (
                    <tr
                      key={txn.id}
                      onClick={() => setSelected(txn)}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-muted/30",
                        activeItem?.id === txn.id && "bg-primary-soft/40"
                      )}
                    >
                      <td className="p-3.5 font-bold capitalize">{txn.type}</td>
                      <td className="p-3.5">
                        <p className="font-bold text-foreground">
                          {txn.userName}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {txn.userEmail}
                        </p>
                      </td>
                      <td className="p-3.5 font-semibold text-foreground">
                        ${txn.amount.toFixed(2)}
                      </td>
                      <td className="p-3.5 capitalize">{txn.status}</td>
                      <td className="p-3.5 text-muted-foreground">
                        {txn.date}
                      </td>
                      <td className="p-3.5 font-mono text-[11px]">
                        {txn.reference}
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
                  Transaction Details
                </h2>

                <div className="mt-4 text-center">
                  <span className="inline-block bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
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
                    <dt className="text-muted-foreground">Type</dt>
                    <dd className="capitalize font-semibold">
                      {activeItem.type}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-muted-foreground">User</dt>
                    <dd className="font-bold">{activeItem.userName}</dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-muted-foreground">Date</dt>
                    <dd>{activeItem.date}</dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-muted-foreground">Payment Method</dt>
                    <dd>{activeItem.paymentMethod}</dd>
                  </div>
                </dl>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
