import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BarChart2,
  BookOpen,
  Clock,
  DollarSign,
  PieChart as PieChartIcon,
  Star,
  Trophy,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { EnrollmentChart } from "@/components/charts/EnrollmentChart";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { courseService } from "@/services/course.service";

const PERFORMANCE_DATA = [
  { name: "Completed", value: 78, color: "#4F46E5" },
  { name: "In Progress", value: 14, color: "#A5B4FC" },
  { name: "Not Started", value: 8, color: "#E2E8F0" },
];

export function AnalyticsPage() {
  const [timeframe, setTimeframe] = useState<"7d" | "30d" | "90d">("30d");

  const analyticsQuery = useQuery({
    queryKey: ["educator-analytics"],
    queryFn: () => courseService.getEducatorAnalytics(),
  });

  const notificationsQuery = useQuery({
    queryKey: ["educator-notifications"],
    queryFn: () => courseService.getNotifications(),
  });

  const stats = analyticsQuery.data?.stats;
  const courses = useMemo(
    () =>
      (analyticsQuery.data?.topCourses ?? []).map((c) => ({
        id: c._id,
        title: c.title,
        thumbnailUrl:
          c.thumbnailUrl ||
          "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
        studentsCount: c.studentsCount ?? 0,
      })),
    [analyticsQuery.data?.topCourses]
  );

  const enrollmentSeries = useMemo(
    () =>
      courses.length > 0
        ? courses.map((c) => ({
            label: c.title.slice(0, 12),
            students: c.studentsCount,
          }))
        : [{ label: "No Data", students: 0 }],
    [courses]
  );

  const recentActivity = useMemo(
    () =>
      (notificationsQuery.data ?? []).slice(0, 5).map((n) => ({
        id: n.id,
        title: n.title || n.message,
        timeAgo: n.timeAgo,
      })),
    [notificationsQuery.data]
  );

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Analytics
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Track your performance, view detailed insights, and grow your
              impact.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Analytics illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* Timeframe Filter + Stats */}
      <div className="flex justify-end">
        <select
          aria-label="Analytics timeframe"
          value={timeframe}
          onChange={(e) =>
            setTimeframe(e.target.value as "7d" | "30d" | "90d")
          }
          className="h-9 border border-border bg-white px-3 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
        >
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Total Courses"
          value={String(stats?.totalCourses ?? 0)}
          icon={BookOpen}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-primary"
        />
        <StatsCard
          label="Total Students"
          value={String(stats?.totalStudents ?? 0)}
          icon={Users}
          iconBgClass="bg-violet-50"
          iconColorClass="text-violet-600"
        />
        <StatsCard
          label="Total Earnings"
          value={`$${(stats?.totalEarnings ?? 0).toFixed(2)}`}
          icon={DollarSign}
          iconBgClass="bg-sky-50"
          iconColorClass="text-sky-600"
        />
        <StatsCard
          label="Average Rating"
          value={String(stats?.averageRating ?? 0)}
          icon={Star}
          iconBgClass="bg-amber-50"
          iconColorClass="text-amber-500"
        />
      </div>

      {/* Charts Split */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="border border-border bg-white p-5 lg:col-span-7">
          <div className="mb-4 flex items-center gap-2">
            <BarChart2 className="size-4 text-primary" />
            <h2 className="text-base font-semibold text-foreground">
              Enrollment Overview
            </h2>
          </div>
          <EnrollmentChart data={enrollmentSeries} />
        </div>

        <div className="border border-border bg-white p-5 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <PieChartIcon className="size-4 text-primary" />
            <h2 className="text-base font-semibold text-foreground">
              Course Performance
            </h2>
          </div>

          <div className="grid items-center gap-4 sm:grid-cols-2">
            <div className="relative h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={PERFORMANCE_DATA}
                    dataKey="value"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={2}
                  >
                    {PERFORMANCE_DATA.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-semibold text-foreground">
                  78%
                </span>
                <span className="text-[10px] text-muted-foreground">
                  Completion
                </span>
              </div>
            </div>

            <ul className="space-y-3 text-xs">
              {PERFORMANCE_DATA.map((item) => (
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

      {/* Bottom Split: Top Courses & Recent Activity */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="border border-border bg-white p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="size-4 text-primary" />
              <h2 className="text-base font-semibold text-foreground">
                Top Courses
              </h2>
            </div>
            <Link
              to="/educator/courses"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover"
            >
              <span>View All</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {courses.slice(0, 3).map((course, idx) => {
              const score = 92 - idx * 5;
              return (
                <div
                  key={course.id}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="w-4 text-xs font-semibold text-muted-foreground">
                      {idx + 1}
                    </span>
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

                  <div className="flex shrink-0 items-center gap-2">
                    <div className="hidden h-2 w-24 overflow-hidden bg-muted sm:block">
                      <div
                        className="h-full bg-primary"
                        style={{ width: `${score}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-foreground">
                      {score}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border border-border bg-white p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="size-4 text-primary" />
              <h2 className="text-base font-semibold text-foreground">
                Recent Activity
              </h2>
            </div>
            <Link
              to="/educator/notifications"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover"
            >
              <span>View All</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <ul className="space-y-3.5">
            {recentActivity.map((act) => (
              <li key={act.id} className="flex items-start gap-3">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
                <div className="min-w-0 text-xs">
                  <p className="font-semibold text-foreground">{act.title}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {act.timeAgo}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
