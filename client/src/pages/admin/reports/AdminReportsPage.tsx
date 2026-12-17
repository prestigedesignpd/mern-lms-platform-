import { useState } from "react";
import {
  BarChart2,
  Download,
  RefreshCcw,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import { useAdminReports } from "@/features/admin/useAdminQueries";
import type { AdminReportsResponse } from "@/types/admin.types";

const TIMEFRAME_OPTIONS: {
  value: AdminReportsResponse["timeframe"];
  label: string;
}[] = [
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
  { value: "1y", label: "Last 12 Months" },
];

export function AdminReportsPage() {
  const [timeframe, setTimeframe] =
    useState<AdminReportsResponse["timeframe"]>("30d");
  const [showGross, setShowGross] = useState(true);
  const [showPayouts, setShowPayouts] = useState(true);
  const [showNet, setShowNet] = useState(true);

  const { data, isLoading, isError, refetch } = useAdminReports(timeframe);

  const handleExportCsv = () => {
    if (!data) return;
    const headers = [
      "Period",
      "Enrollments",
      "Gross Revenue ($)",
      "Educator Payouts ($)",
      "Refunds ($)",
      "Platform Net ($)",
    ];
    const rows = data.revenueSeries.map((row) => [
      row.label,
      row.enrollments,
      row.grossRevenue,
      row.payouts,
      row.refunds,
      row.netRevenue,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `admin-report-${timeframe}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported admin-report-${timeframe}.csv`);
  };

  if (isLoading) {
    return <LoadingState message="Loading platform reports..." />;
  }

  if (isError || !data) {
    return (
      <ErrorState
        title="Unable to load reports"
        description="Connect GET /api/v1/admin/reports on the server or retry."
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="flex flex-col justify-between gap-4 border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F6F7FF] to-[#E8EEFF] p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Reports & Analytics
          </h1>
          <p className="text-xs text-slate-600 sm:text-sm">
            Analyze gross sales, educator payouts, category performance, and
            refund trends.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Report timeframe"
            value={timeframe}
            onChange={(e) =>
              setTimeframe(
                e.target.value as AdminReportsResponse["timeframe"]
              )
            }
            className="h-9 border border-border bg-white px-3 text-xs font-medium text-slate-700 focus:border-primary focus:outline-none"
          >
            {TIMEFRAME_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <Button
            type="button"
            onClick={handleExportCsv}
            className="h-9 rounded-none bg-primary px-4 text-xs font-medium text-primary-foreground hover:bg-primary-hover"
          >
            <Download className="size-3.5" />
            <span>Export CSV</span>
          </Button>
        </div>
      </section>

      {/* KPI Strip */}
      <section aria-label="Report metrics">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatsCard
            label="Gross Revenue"
            value={`$${data.stats.totalRevenue.toLocaleString()}`}
            delta={data.stats.revenueDelta}
            icon={Wallet}
            iconBgClass="bg-indigo-50"
            iconColorClass="text-primary"
          />
          <StatsCard
            label="Platform Net Margin"
            value={`$${data.stats.netMargin.toLocaleString()}`}
            delta={data.stats.marginDelta}
            icon={TrendingUp}
            iconBgClass="bg-emerald-50"
            iconColorClass="text-emerald-600"
          />
          <StatsCard
            label="New Enrollments"
            value={data.stats.newEnrollments.toLocaleString()}
            delta={data.stats.enrollmentsDelta}
            icon={Users}
            iconBgClass="bg-sky-50"
            iconColorClass="text-sky-600"
          />
          <StatsCard
            label="Refund Rate"
            value={`${data.stats.refundRatePercent.toFixed(1)}%`}
            delta={data.stats.refundDelta}
            icon={RefreshCcw}
            iconBgClass="bg-amber-50"
            iconColorClass="text-amber-600"
          />
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid gap-5 xl:grid-cols-12">
        <div className="border border-border bg-white p-5 xl:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BarChart2 className="size-4 text-primary" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Revenue vs. Educator Payouts
                </h2>
                <p className="text-[11px] text-slate-500">
                  Compare gross sales, payout volume, and net platform margin
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowGross((v) => !v)}
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  showGross
                    ? "border-primary/40 bg-indigo-50 text-primary"
                    : "border-border bg-white text-slate-500"
                }`}
              >
                <span className="size-2 bg-primary" />
                Gross
              </button>
              <button
                type="button"
                onClick={() => setShowPayouts((v) => !v)}
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  showPayouts
                    ? "border-sky-300 bg-sky-50 text-sky-700"
                    : "border-border bg-white text-slate-500"
                }`}
              >
                <span className="size-2 bg-sky-500" />
                Payouts
              </button>
              <button
                type="button"
                onClick={() => setShowNet((v) => !v)}
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  showNet
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                    : "border-border bg-white text-slate-500"
                }`}
              >
                <span className="size-2 bg-emerald-500" />
                Net
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={data.revenueSeries}
                margin={{ top: 10, right: 12, left: -4, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    borderRadius: 0,
                    fontSize: "12px",
                    color: "#0F172A",
                  }}
                  formatter={(value) => [
                    `$${Number(value).toLocaleString()}`,
                    "",
                  ]}
                />
                {showGross && (
                  <Bar
                    dataKey="grossRevenue"
                    name="Gross Revenue"
                    fill="#4F46E5"
                    fillOpacity={0.85}
                    barSize={22}
                  />
                )}
                {showPayouts && (
                  <Bar
                    dataKey="payouts"
                    name="Educator Payouts"
                    fill="#0EA5E9"
                    fillOpacity={0.75}
                    barSize={22}
                  />
                )}
                {showNet && (
                  <Line
                    type="monotone"
                    dataKey="netRevenue"
                    name="Platform Net"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "#10B981", strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: "#10B981" }}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Performance Horizontal Bar Chart */}
        <div className="border border-border bg-white p-5 xl:col-span-4">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Revenue by Category
            </h2>
            <p className="text-[11px] text-slate-500">
              Top performing domains for this period
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.categoryMetrics}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={90}
                  tick={{ fontSize: 11, fill: "#475569" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    borderRadius: 0,
                    fontSize: "12px",
                  }}
                  formatter={(value) => [
                    `$${Number(value).toLocaleString()}`,
                    "Revenue",
                  ]}
                />
                <Bar
                  dataKey="revenue"
                  fill="#4F46E5"
                  fillOpacity={0.85}
                  barSize={18}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Detailed Financial Table */}
      <section className="border border-border bg-white">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Financial & Enrollment Breakdown
            </h2>
            <p className="text-[11px] text-slate-500">
              Period-by-period summary matching the selected timeframe
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-border bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Period</th>
                <th className="px-5 py-3">Enrollments</th>
                <th className="px-5 py-3">Gross Revenue</th>
                <th className="px-5 py-3">Educator Payouts</th>
                <th className="px-5 py-3">Refunds</th>
                <th className="px-5 py-3 text-right">Platform Net</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {data.revenueSeries.map((row) => (
                <tr
                  key={row.label}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    {row.label}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {row.enrollments.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    ${row.grossRevenue.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    ${row.payouts.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-rose-600">
                    ${row.refunds.toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold text-emerald-600">
                    ${row.netRevenue.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
