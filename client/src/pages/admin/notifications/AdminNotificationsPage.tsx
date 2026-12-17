import { useState } from "react";
import {
  Bell,
  Calendar,
  CheckCheck,
  CheckCircle2,
  Flame,
  Settings,
  Zap,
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
  useAdminNotifications,
  useMarkAllAdminNotificationsRead,
} from "@/features/admin/useAdminQueries";
import { cn } from "@/lib/utils";

type AdminNotifTab =
  | "all"
  | "unread"
  | "read"
  | "system"
  | "user_activity"
  | "financial";

export function AdminNotificationsPage() {
  const [tab, setTab] = useState<AdminNotifTab>("all");
  const [page, setPage] = useState(1);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(true);
  const [courseAlerts, setCourseAlerts] = useState(true);
  const [financialAlerts, setFinancialAlerts] = useState(true);

  const { data, isLoading, isError, refetch } = useAdminNotifications({
    filter: tab === "all" ? undefined : tab,
    page,
  });

  const markAllMutation = useMarkAllAdminNotificationsRead();

  const items = data?.items ?? [];
  const stats = data?.stats;

  const handleMarkAllRead = () => {
    markAllMutation.mutate(undefined, {
      onSuccess: () => toast.success("All notifications marked as read."),
      onError: () => toast.error("Failed to mark notifications as read."),
    });
  };

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Notifications
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Manage and view all platform notifications.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Admin notifications illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Unread"
          value={String(stats?.unread ?? 0)}
          icon={Bell}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-primary"
        />
        <StatsCard
          label="Total"
          value={String(stats?.total ?? 0)}
          icon={CheckCircle2}
          iconBgClass="bg-sky-50"
          iconColorClass="text-sky-600"
        />
        <StatsCard
          label="This Week"
          value={String(stats?.thisWeek ?? 0)}
          icon={Calendar}
          iconBgClass="bg-emerald-50"
          iconColorClass="text-emerald-600"
        />
        <StatsCard
          label="This Month"
          value={String(stats?.thisMonth ?? 0)}
          icon={Flame}
          iconBgClass="bg-amber-50"
          iconColorClass="text-amber-500"
        />
      </div>

      {/* Tabs + Actions */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "unread", label: "Unread" },
              { id: "read", label: "Read" },
              { id: "system", label: "System" },
              { id: "user_activity", label: "User Activity" },
              { id: "financial", label: "Financial" },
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
                "border px-3 py-2 text-xs font-semibold transition-colors",
                tab === t.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-white text-muted-foreground hover:text-foreground"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={markAllMutation.isPending || items.length === 0}
          onClick={handleMarkAllRead}
          className="h-9 rounded-none px-4 text-xs font-semibold"
        >
          <CheckCheck className="size-3.5 text-primary" />
          <span>Mark All as Read</span>
        </Button>
      </div>

      {/* Split: Notifications Feed + Settings Sidebar */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {isLoading ? (
            <LoadingState message="Loading notifications..." />
          ) : isError ? (
            <ErrorState
              title="Unable to load notifications"
              description="Connect GET /api/v1/admin/notifications on the backend to view platform alerts."
              onRetry={() => void refetch()}
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No notifications"
              description="Platform alerts for registrations, approvals, and withdrawals will appear here."
            />
          ) : (
            <>
              <div className="divide-y divide-border border border-border bg-white">
                {items.map((n) => (
                  <div
                    key={n.id}
                    className={cn(
                      "flex items-start justify-between gap-3 p-4",
                      n.unread && "border-l-4 border-l-primary bg-primary-soft/30"
                    )}
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {n.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {n.message}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="text-[11px] text-muted-foreground">
                        {n.timeAgo}
                      </span>
                      <p className="mt-1">
                        <span
                          className={cn(
                            "px-2 py-0.5 text-[10px] font-bold uppercase",
                            n.unread
                              ? "bg-primary-soft text-primary"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          {n.unread ? "Unread" : "Read"}
                        </span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Pagination
                currentPage={data?.page ?? 1}
                totalPages={data?.totalPages ?? 1}
                onPageChange={setPage}
              />
            </>
          )}
        </div>

        {/* Right Sidebar */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="border border-border bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
              <Settings className="size-4 text-primary" />
              <span>Notification Settings</span>
            </div>
            <p className="mb-4 text-xs text-muted-foreground">
              Customize your notification preferences.
            </p>

            <div className="space-y-3 text-xs">
              <label className="flex cursor-pointer items-center justify-between">
                <span className="font-semibold">Email Notifications</span>
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="size-4 accent-primary"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between">
                <span className="font-semibold">Push Notifications</span>
                <input
                  type="checkbox"
                  checked={pushAlerts}
                  onChange={(e) => setPushAlerts(e.target.checked)}
                  className="size-4 accent-primary"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between">
                <span className="font-semibold">Course Updates</span>
                <input
                  type="checkbox"
                  checked={courseAlerts}
                  onChange={(e) => setCourseAlerts(e.target.checked)}
                  className="size-4 accent-primary"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between">
                <span className="font-semibold">Financial Alerts</span>
                <input
                  type="checkbox"
                  checked={financialAlerts}
                  onChange={(e) => setFinancialAlerts(e.target.checked)}
                  className="size-4 accent-primary"
                />
              </label>
            </div>
          </div>

          <div className="border border-border bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
              <Zap className="size-4 text-primary" />
              <span>Quick Actions</span>
            </div>

            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={markAllMutation.isPending || items.length === 0}
              className="flex w-full items-center gap-2 px-2 py-2 text-left text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-50"
            >
              <CheckCheck className="size-4 text-primary" />
              <span>Mark All as Read</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
