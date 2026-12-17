import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BarChart2,
  BookOpen,
  Clock,
  MessageSquare,
  MoreVertical,
  Plus,
  Star,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { EnrollmentChart } from "@/components/charts/EnrollmentChart";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingState } from "@/components/common/LoadingState";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { cn } from "@/lib/utils";
import { courseService } from "@/services/course.service";

const STAT_META = {
  courses: {
    icon: BookOpen,
    bg: "bg-indigo-50",
    color: "text-primary",
  },
  students: {
    icon: Users,
    bg: "bg-violet-50",
    color: "text-violet-600",
  },
  earnings: {
    icon: Wallet,
    bg: "bg-sky-50",
    color: "text-sky-600",
  },
  rating: {
    icon: Star,
    bg: "bg-amber-50",
    color: "text-amber-500",
  },
} as const;

const QUICK_ACTIONS = [
  {
    title: "Create New Course",
    subtitle: "Start teaching today",
    href: "/educator/courses/new",
    icon: Plus,
  },
  {
    title: "Manage Students",
    subtitle: "View your learners",
    href: "/educator/students",
    icon: Users,
  },
  {
    title: "View Earnings",
    subtitle: "Track your income",
    href: "/educator/earnings",
    icon: BarChart2,
  },
  {
    title: "Check Messages",
    subtitle: "Respond to students",
    href: "/educator/messages",
    icon: MessageSquare,
  },
] as const;

export function EducatorDashboardPage() {
  const [timeframe, setTimeframe] = useState<"7d" | "30d" | "90d">("30d");

  const analyticsQuery = useQuery({
    queryKey: ["educator-analytics"],
    queryFn: () => courseService.getEducatorAnalytics(),
  });

  const coursesQuery = useQuery({
    queryKey: ["educator-my-courses"],
    queryFn: () => courseService.getEducatorCourses(),
  });

  const notificationsQuery = useQuery({
    queryKey: ["educator-notifications"],
    queryFn: () => courseService.getNotifications(),
  });

  const statsData = analyticsQuery.data?.stats;
  const stats = useMemo(
    () => [
      {
        id: "courses",
        label: "Total Courses",
        value: String(statsData?.totalCourses ?? coursesQuery.data?.length ?? 0),
        icon: "courses" as const,
      },
      {
        id: "students",
        label: "Total Students",
        value: String(statsData?.totalStudents ?? 0),
        icon: "students" as const,
      },
      {
        id: "earnings",
        label: "Total Earnings",
        value: `$${(statsData?.totalEarnings ?? 0).toFixed(2)}`,
        icon: "earnings" as const,
      },
      {
        id: "rating",
        label: "Average Rating",
        value: String(statsData?.averageRating ?? 0),
        icon: "rating" as const,
      },
    ],
    [statsData, coursesQuery.data?.length]
  );

  const courses = useMemo(
    () =>
      (coursesQuery.data ?? []).slice(0, 5).map((c) => ({
        id: c._id,
        slug: c.slug,
        title: c.title,
        thumbnailUrl:
          c.thumbnailUrl ||
          "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
        studentsCount: c.studentsCount ?? 0,
        lessonsCount: c.lessonsCount ?? 0,
        status: c.status === "published" ? "Published" : "Draft",
      })),
    [coursesQuery.data]
  );

  const enrollmentSeries = useMemo(
    () =>
      courses.length > 0
        ? courses.map((c) => ({
            label: c.title.slice(0, 12),
            students: c.studentsCount,
          }))
        : [{ label: "No Courses", students: 0 }],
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
      {/* Header Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Educator Dashboard
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Manage your courses, track your earnings, and monitor your
              students.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Educator teaching students"
              className="h-32 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 KPI Stats Cards */}
      <section aria-label="Educator statistics">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const meta = STAT_META[stat.icon];
            return (
              <StatsCard
                key={stat.id}
                label={stat.label}
                value={stat.value}
                icon={meta.icon}
                iconBgClass={meta.bg}
                iconColorClass={meta.color}
              />
            );
          })}
        </div>
      </section>

      {/* Middle Split: Overview Chart & Quick Actions */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Overview Enrollment Chart */}
        <div className="border border-border bg-white p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart2 className="size-4 text-primary" />
              <h2 className="text-base font-semibold text-foreground">
                Overview
              </h2>
            </div>

            <select
              aria-label="Enrollment overview timeframe"
              value={timeframe}
              onChange={(e) =>
                setTimeframe(e.target.value as "7d" | "30d" | "90d")
              }
              className="h-8 border border-border bg-surface-subtle px-2.5 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>
          </div>

          <EnrollmentChart data={enrollmentSeries} />
        </div>

        {/* Quick Actions 2x2 Grid */}
        <div className="border border-border bg-white p-5 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <Zap className="size-4 text-primary" />
            <h2 className="text-base font-semibold text-foreground">
              Quick Actions
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.title}
                  to={action.href}
                  className="group flex flex-col items-center justify-center border border-border bg-surface-subtle/70 p-4 text-center transition-colors hover:border-primary/40 hover:bg-primary-soft/50"
                >
                  <div className="mb-2.5 flex size-10 items-center justify-center rounded-full bg-primary text-white transition-transform group-hover:scale-105">
                    <Icon className="size-5" />
                  </div>
                  <p className="text-xs font-semibold text-foreground">
                    {action.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {action.subtitle}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Split: My Courses & Recent Activity */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* My Courses */}
        <div className="border border-border bg-white p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="size-4 text-primary" />
              <h2 className="text-base font-semibold text-foreground">
                My Courses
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

          {coursesQuery.isLoading ? (
            <LoadingState message="Loading courses..." />
          ) : courses.length === 0 ? (
            <EmptyState
              title="No courses created yet"
              description="Create your first course to start teaching on the platform."
            />
          ) : (
            <div className="divide-y divide-border/70">
              {courses.map((course) => (
              <div
                key={course.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="aspect-[16/10] w-16 shrink-0 object-cover"
                  />
                  <div className="min-w-0">
                    <Link
                      to={`/courses/${course.slug}`}
                      className="block truncate text-xs font-semibold text-foreground hover:text-primary sm:text-sm"
                    >
                      {course.title}
                    </Link>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {course.studentsCount.toLocaleString()} students ·{" "}
                      {course.lessonsCount} lessons
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold",
                      course.status === "Published"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-800"
                    )}
                  >
                    <span className="size-1.5 rounded-full bg-current" />
                    {course.status}
                  </span>
                  <Link
                    to="/educator/courses"
                    aria-label={`Manage ${course.title}`}
                    className="inline-flex size-7 items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <MoreVertical className="size-4" />
                  </Link>
                </div>
              </div>
            ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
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

          {recentActivity.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No recent activity yet.
            </p>
          ) : (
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
          )}
        </div>
      </section>
    </div>
  );
}
