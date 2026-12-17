import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BarChart2,
  Calendar,
  CheckCircle2,
  PieChart as PieChartIcon,
  ShoppingCart,
  Star,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { RevenueChart, type RevenuePoint } from "@/components/charts/RevenueChart";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { courseService } from "@/services/course.service";
import { paymentService } from "@/services/payment.service";

const REVENUE_SERIES: Record<"7d" | "30d" | "90d" | "1y", RevenuePoint[]> = {
  "7d": [
    { label: "Mon", amount: 0 },
    { label: "Tue", amount: 0 },
    { label: "Wed", amount: 0 },
    { label: "Thu", amount: 0 },
    { label: "Fri", amount: 0 },
    { label: "Sat", amount: 0 },
    { label: "Sun", amount: 0 },
  ],
  "30d": [
    { label: "Week 1", amount: 0 },
    { label: "Week 2", amount: 0 },
    { label: "Week 3", amount: 0 },
    { label: "Week 4", amount: 0 },
  ],
  "90d": [
    { label: "Month 1", amount: 0 },
    { label: "Month 2", amount: 0 },
    { label: "Month 3", amount: 0 },
  ],
  "1y": [
    { label: "Q1", amount: 0 },
    { label: "Q2", amount: 0 },
    { label: "Q3", amount: 0 },
    { label: "Q4", amount: 0 },
  ],
};

const BREAKDOWN_DATA = [
  { name: "Course Sales", value: 100, color: "#4F46E5" },
];

export function EarningsPage() {
  const [timeframe, setTimeframe] = useState<"7d" | "30d" | "90d" | "1y">("30d");

  const analyticsQuery = useQuery({
    queryKey: ["educator-analytics"],
    queryFn: () => courseService.getEducatorAnalytics(),
  });

  const withdrawalsQuery = useQuery({
    queryKey: ["educator-withdrawals"],
    queryFn: () => paymentService.getEducatorWithdrawals(),
  });

  const totalEarnings = analyticsQuery.data?.stats.totalEarnings ?? 0;
  const totalSales = analyticsQuery.data?.stats.totalStudents ?? 0;
  const averageSale = totalSales > 0 ? totalEarnings / totalSales : 0;
  const availableBalance = withdrawalsQuery.data?.availableBalance ?? totalEarnings;

  const courses = useMemo(
    () =>
      (analyticsQuery.data?.topCourses ?? []).map((c) => ({
        id: c._id,
        title: c.title,
        thumbnailUrl:
          c.thumbnailUrl ||
          "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
        studentsCount: c.studentsCount ?? 0,
        revenue: Number(((c.studentsCount ?? 0) * (c.price ?? 0)).toFixed(2)),
        rating: c.ratingAverage ?? 0,
      })),
    [analyticsQuery.data?.topCourses]
  );

  const salesTransactions = useMemo(
    () =>
      (withdrawalsQuery.data?.items ?? []).map((w) => ({
        id: w._id,
        reference: w.reference,
        date: new Date(w.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        courseTitle: `Withdrawal (${w.reference})`,
        studentName: w.method === "bank_transfer" ? "Bank Transfer" : "PayPal",
        amount: w.amount,
        status: w.status === "completed" ? "Completed" : w.status,
      })),
    [withdrawalsQuery.data?.items]
  );

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-2 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Earnings
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Track your earnings and view detailed revenue reports.
            </p>
            <div className="pt-1">
              <Button
                render={<Link to="/educator/withdrawals" />}
                className="h-9 rounded-none bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                <span>Request Withdrawal</span>
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Earnings illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Total Earnings"
          value={`$${totalEarnings.toFixed(2)}`}
          icon={Wallet}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-primary"
        />
        <StatsCard
          label="Total Enrollments"
          value={String(totalSales)}
          icon={ShoppingCart}
          iconBgClass="bg-violet-50"
          iconColorClass="text-violet-600"
        />
        <StatsCard
          label="Average Per Student"
          value={`$${averageSale.toFixed(2)}`}
          icon={TrendingUp}
          iconBgClass="bg-sky-50"
          iconColorClass="text-sky-600"
        />
        <StatsCard
          label="Available Balance"
          value={`$${availableBalance.toFixed(2)}`}
          icon={Calendar}
          iconBgClass="bg-emerald-50"
          iconColorClass="text-emerald-600"
        />
      </div>

      {/* Middle Split: Earnings Overview + Breakdown */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="border border-border bg-white p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart2 className="size-4 text-primary" />
              <h2 className="text-base font-semibold text-foreground">
                Earnings Overview
              </h2>
            </div>

            <div className="flex flex-wrap gap-1 border border-border bg-surface-subtle p-1">
              {(
                [
                  { id: "7d", label: "7 Days" },
                  { id: "30d", label: "30 Days" },
                  { id: "90d", label: "90 Days" },
                  { id: "1y", label: "1 Year" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTimeframe(tab.id)}
                  className={cn(
                    "px-2.5 py-1 text-[11px] font-bold transition-colors",
                    timeframe === tab.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <RevenueChart data={REVENUE_SERIES[timeframe]} />
        </div>

        <div className="border border-border bg-white p-5 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <PieChartIcon className="size-4 text-primary" />
            <h2 className="text-base font-semibold text-foreground">
              Earnings Breakdown
            </h2>
          </div>

          <div className="grid items-center gap-4 sm:grid-cols-2">
            <div className="relative h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={BREAKDOWN_DATA}
                    dataKey="value"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={2}
                  >
                    {BREAKDOWN_DATA.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-base font-semibold text-foreground">
                  $2,450
                </span>
                <span className="text-[11px] text-muted-foreground">Total</span>
              </div>
            </div>

            <ul className="space-y-3 text-xs">
              {BREAKDOWN_DATA.map((item) => (
                <li
                  key={item.name}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 font-semibold text-foreground">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <span className="font-semibold text-foreground">
                    {item.value}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Split: Recent Transactions + Top Earning Courses */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="border border-border bg-white p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">
              Recent Transactions
            </h2>
            <Link
              to="/educator/withdrawals"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover"
            >
              <span>Withdrawals</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-xs">
              <thead className="border-b border-border text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="pb-2.5">Date</th>
                  <th className="pb-2.5">Course</th>
                  <th className="pb-2.5">Amount</th>
                  <th className="pb-2.5">Status</th>
                  <th className="pb-2.5">Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {salesTransactions.map((sale) => (
                  <tr key={sale.id}>
                    <td className="py-3 text-muted-foreground">{sale.date}</td>
                    <td className="py-3 font-bold text-foreground">
                      {sale.courseTitle}
                    </td>
                    <td className="py-3 font-semibold text-foreground">
                      ${sale.amount.toFixed(2)}
                    </td>
                    <td className="py-3">
                      <span className="inline-flex items-center gap-1 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <CheckCircle2 className="size-3" />
                        {sale.status}
                      </span>
                    </td>
                    <td className="py-3 font-mono text-[11px] text-muted-foreground">
                      {sale.reference}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border border-border bg-white p-5 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <Star className="size-4 text-primary" />
            <h2 className="text-base font-semibold text-foreground">
              Top Earning Courses
            </h2>
          </div>

          <div className="divide-y divide-border/70">
            {courses.slice(0, 3).map((course) => (
              <div
                key={course.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="aspect-[16/10] w-14 shrink-0 object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {course.title}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {course.studentsCount} students
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-sm font-semibold text-primary">
                  ${course.revenue.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
