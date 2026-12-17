import { useState } from "react";
import {
  ArrowRight,
  BarChart2,
  BookOpen,
  PieChart as PieChartIcon,
  Star,
  Trophy,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { useAdminOverview } from "@/features/admin/useAdminQueries";

const DISTRIBUTION_COLORS: Record<string, string> = {
  Students: "#4F46E5",
  Educators: "#0EA5E9",
  Admins: "#10B981",
};

export function AdminDashboardPage() {
  const [timeframe, setTimeframe] = useState<"7d" | "30d" | "90d">("30d");
  const [showUsers, setShowUsers] = useState(true);
  const [showCourses, setShowCourses] = useState(true);
  const { data, isLoading, isError, refetch } = useAdminOverview(timeframe);

  const stats = data?.stats;
  const growthSeries = data?.growthSeries ?? [];
  const distribution = data?.userDistribution ?? [];
  const activities = data?.recentActivities ?? [];
  const topCourses = data?.topCourses ?? [];

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F6F7FF] to-[#E8EEFF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              Admin Dashboard
            </h1>
            <p className="text-xs text-slate-600 sm:text-sm">
              Overview of your platform performance, users, and course activity.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Admin platform overview"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section aria-label="Platform metrics">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatsCard
            label="Total Users"
            value={stats ? stats.totalUsers.toLocaleString() : "0"}
            delta={stats?.usersDelta}
            icon={Users}
            iconBgClass="bg-indigo-50"
            iconColorClass="text-primary"
          />
          <StatsCard
            label="Total Courses"
            value={stats ? stats.totalCourses.toLocaleString() : "0"}
            delta={stats?.coursesDelta}
            icon={BookOpen}
            iconBgClass="bg-violet-50"
            iconColorClass="text-violet-600"
          />
          <StatsCard
            label="Total Earnings"
            value={stats ? `$${stats.totalEarnings.toLocaleString()}` : "$0"}
            delta={stats?.earningsDelta}
            icon={Wallet}
            iconBgClass="bg-sky-50"
            iconColorClass="text-sky-600"
          />
          <StatsCard
            label="Average Rating"
            value={stats ? stats.averageRating.toFixed(1) : "0.0"}
            delta={stats?.ratingDelta}
            icon={Star}
            iconBgClass="bg-amber-50"
            iconColorClass="text-amber-500"
          />
        </div>
      </section>

      {isLoading ? (
        <LoadingState message="Loading platform analytics..." />
      ) : isError ? (
        <ErrorState
          title="Admin overview endpoint unavailable"
          description="Connect GET /api/v1/admin/overview on the server to populate live platform metrics and charts."
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          {/* Middle Split: Platform Growth & User Distribution */}
          <section className="grid gap-5 xl:grid-cols-12">
            <div className="border border-border bg-white p-5 xl:col-span-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <BarChart2 className="size-4 text-primary" />
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      Platform Growth
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Active users and published courses comparison
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowUsers((v) => !v)}
                    className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      showUsers
                        ? "border-primary/40 bg-indigo-50 text-primary"
                        : "border-border bg-white text-slate-500"
                    }`}
                  >
                    <span className="size-2 bg-primary" />
                    Users
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCourses((v) => !v)}
                    className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      showCourses
                        ? "border-sky-300 bg-sky-50 text-sky-700"
                        : "border-border bg-white text-slate-500"
                    }`}
                  >
                    <span className="size-2 bg-sky-500" />
                    Courses
                  </button>
                  <select
                    aria-label="Growth timeframe"
                    value={timeframe}
                    onChange={(e) =>
                      setTimeframe(e.target.value as "7d" | "30d" | "90d")
                    }
                    className="h-7 border border-border bg-slate-50 px-2 text-[11px] font-medium text-slate-700 focus:border-primary focus:outline-none"
                  >
                    <option value="7d">Last 7 Days</option>
                    <option value="30d">Last 30 Days</option>
                    <option value="90d">Last 90 Days</option>
                  </select>
                </div>
              </div>

              {growthSeries.length === 0 ? (
                <EmptyState
                  title="No growth data yet"
                  description="Growth metrics will appear here once platform events are recorded."
                />
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={growthSeries}
                      margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="adminUsersFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#4F46E5"
                            stopOpacity={0.2}
                          />
                          <stop
                            offset="95%"
                            stopColor="#4F46E5"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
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
                        yAxisId="left"
                        tick={{ fontSize: 11, fill: "#64748B" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        tick={{ fontSize: 11, fill: "#64748B" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#FFFFFF",
                          border: "1px solid #E2E8F0",
                          borderRadius: 0,
                          fontSize: "12px",
                          color: "#0F172A",
                        }}
                      />
                      {showUsers && (
                        <Area
                          yAxisId="left"
                          type="monotone"
                          dataKey="users"
                          name="Users"
                          stroke="#4F46E5"
                          strokeWidth={2}
                          fill="url(#adminUsersFill)"
                        />
                      )}
                      {showCourses && (
                        <Bar
                          yAxisId="right"
                          dataKey="courses"
                          name="Courses"
                          fill="#0EA5E9"
                          fillOpacity={0.75}
                          barSize={24}
                        />
                      )}
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="border border-border bg-white p-5 xl:col-span-4">
              <div className="mb-4 flex items-center gap-2">
                <PieChartIcon className="size-4 text-primary" />
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    User Distribution
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Breakdown by platform role
                  </p>
                </div>
              </div>

              {distribution.length === 0 ? (
                <EmptyState
                  title="No user distribution data"
                  description="Distribution across Students, Educators, and Admins will appear here."
                />
              ) : (
                <div className="grid items-center gap-4 sm:grid-cols-2">
                  <div className="relative h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#FFFFFF",
                            border: "1px solid #E2E8F0",
                            borderRadius: 0,
                            fontSize: "12px",
                          }}
                          formatter={(value) => [`${String(value)}%`, "Share"]}
                        />
                        <Pie
                          data={distribution}
                          dataKey="percentage"
                          nameKey="name"
                          innerRadius={52}
                          outerRadius={74}
                          paddingAngle={2}
                        >
                          {distribution.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={DISTRIBUTION_COLORS[entry.name] ?? "#4F46E5"}
                            />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-base font-semibold text-slate-900">
                        {stats ? stats.totalUsers.toLocaleString() : "0"}
                      </span>
                      <span className="text-[10px] text-slate-500">Total</span>
                    </div>
                  </div>
                  <ul className="space-y-3 text-xs">
                    {distribution.map((item) => (
                      <li
                        key={item.name}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="flex items-center gap-2 font-medium text-slate-700">
                          <span
                            className="size-2.5 shrink-0"
                            style={{
                              backgroundColor:
                                DISTRIBUTION_COLORS[item.name] ?? "#4F46E5",
                            }}
                          />
                          {item.name}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {item.percentage}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>

          {/* Bottom Split: Recent Activities & Top Courses */}
          <section className="grid gap-5 xl:grid-cols-12">
            <div className="border border-border bg-white p-5 xl:col-span-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="size-4 text-primary" />
                  <h2 className="text-sm font-semibold text-slate-900">
                    Recent Activities
                  </h2>
                </div>
                <Link
                  to="/admin/notifications"
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-hover"
                >
                  <span>View All</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>

              {activities.length === 0 ? (
                <EmptyState
                  title="No recent activity"
                  description="Latest registrations, courses, and withdrawals will appear here."
                />
              ) : (
                <ul className="space-y-3.5">
                  {activities.map((activity) => (
                    <li
                      key={activity.id}
                      className="flex items-start justify-between gap-3 border-b border-border/60 pb-3 last:border-b-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-900">
                          {activity.title}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-slate-500">
                          {activity.description}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {activity.timeAgo}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border border-border bg-white p-5 xl:col-span-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="size-4 text-amber-500" />
                  <h2 className="text-sm font-semibold text-slate-900">
                    Top Courses
                  </h2>
                </div>
                <Link
                  to="/admin/courses"
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-hover"
                >
                  <span>View All</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>

              {topCourses.length === 0 ? (
                <EmptyState
                  title="No courses ranked yet"
                  description="Top performing courses will appear once enrollments begin."
                />
              ) : (
                <ul className="space-y-3.5">
                  {topCourses.map((course, idx) => (
                    <li key={course.id} className="flex items-center gap-3">
                      <span className="w-4 shrink-0 text-xs font-medium text-slate-400">
                        {idx + 1}
                      </span>
                      {course.thumbnailUrl && (
                        <img
                          src={course.thumbnailUrl}
                          alt={course.title}
                          className="size-10 shrink-0 object-cover"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-slate-900">
                          {course.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          by {course.instructorName} ·{" "}
                          {course.studentsCount.toLocaleString()} students
                        </p>
                      </div>
                      <div className="hidden w-24 items-center gap-2 sm:flex">
                        <div className="h-1.5 flex-1 bg-slate-100">
                          <div
                            className="h-full bg-primary"
                            style={{ width: `${course.completionRate}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-medium text-slate-600">
                          {course.completionRate}%
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
