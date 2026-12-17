import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Award,
  BarChart2,
  BookOpen,
  CheckCircle2,
  Eye,
  GraduationCap,
  Play,
  Star,
  Target,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingState } from "@/components/common/LoadingState";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import { courseService } from "@/services/course.service";
import { paymentService } from "@/services/payment.service";
import { useAuthStore } from "@/store";

const STAT_META = {
  courses: {
    icon: BookOpen,
    bg: "bg-indigo-50",
    color: "text-primary",
  },
  completed: {
    icon: CheckCircle2,
    bg: "bg-emerald-50",
    color: "text-emerald-600",
  },
  certificates: {
    icon: Award,
    bg: "bg-violet-50",
    color: "text-violet-600",
  },
  spent: {
    icon: Wallet,
    bg: "bg-amber-50",
    color: "text-amber-600",
  },
} as const;

const ACTIVITY_ICONS = {
  enroll: GraduationCap,
  complete: CheckCircle2,
  view: Eye,
} as const;

interface ActivityPoint {
  label: string;
  hours: number;
  lessons: number;
}

export function StudentDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [range, setRange] = useState<"7d" | "30d" | "90d">("7d");
  const [showHours, setShowHours] = useState(true);
  const [showLessons, setShowLessons] = useState(true);

  const enrolledQuery = useQuery({
    queryKey: ["student-enrolled-courses"],
    queryFn: () => courseService.getEnrolledCourses(),
  });

  const certificatesQuery = useQuery({
    queryKey: ["student-certificates"],
    queryFn: () => courseService.getCertificates(),
  });

  const paymentsQuery = useQuery({
    queryKey: ["student-payment-history"],
    queryFn: () => paymentService.getPaymentHistory(),
  });

  const enrolledCourses = useMemo(
    () => enrolledQuery.data ?? [],
    [enrolledQuery.data]
  );
  const certificates = useMemo(
    () => certificatesQuery.data ?? [],
    [certificatesQuery.data]
  );
  const payments = useMemo(
    () => paymentsQuery.data ?? [],
    [paymentsQuery.data]
  );

  const completedCoursesCount = enrolledCourses.filter(
    (c) => c.status === "Completed"
  ).length;
  const totalSpent = payments
    .filter((p) => p.status === "completed")
    .reduce((sum, p) => sum + p.amount, 0);

  const stats = useMemo(
    () => [
      {
        id: "enrolled",
        label: "Enrolled Courses",
        value: String(enrolledCourses.length),
        icon: "courses" as const,
      },
      {
        id: "completed",
        label: "Completed Courses",
        value: String(completedCoursesCount),
        icon: "completed" as const,
      },
      {
        id: "certificates",
        label: "Certificates Earned",
        value: String(certificates.length),
        icon: "certificates" as const,
      },
      {
        id: "spent",
        label: "Total Spent",
        value: `$${totalSpent.toFixed(2)}`,
        icon: "spent" as const,
      },
    ],
    [enrolledCourses.length, completedCoursesCount, certificates.length, totalSpent]
  );

  const continueLearning =
    enrolledCourses.find((c) => c.status === "In Progress") ??
    enrolledCourses[0] ??
    null;

  const recentActivity = useMemo(
    () =>
      enrolledCourses.slice(0, 4).map((course) => ({
        id: course.id,
        icon: (course.status === "Completed" ? "complete" : "enroll") as
          | "enroll"
          | "complete"
          | "view",
        description:
          course.status === "Completed" ? "Completed" : "Enrolled in",
        highlight: course.title,
        timeAgo: course.lastAccessedLabel,
      })),
    [enrolledCourses]
  );

  const activityData: ActivityPoint[] = useMemo(() => {
    if (enrolledCourses.length === 0) {
      return [{ label: "No Courses", hours: 0, lessons: 0 }];
    }
    const maxItems = range === "7d" ? 4 : range === "30d" ? 6 : 8;
    return enrolledCourses.slice(0, maxItems).map((course) => ({
      label:
        course.title.length > 14
          ? `${course.title.slice(0, 14)}…`
          : course.title,
      hours: Number(((course.completedLessons * 15) / 60).toFixed(1)),
      lessons: course.completedLessons,
    }));
  }, [enrolledCourses, range]);

  const achievement = {
    current: completedCoursesCount,
    target: Math.max(enrolledCourses.length, 1),
    title:
      completedCoursesCount > 0
        ? "Course Completer"
        : "Getting Started",
    description:
      enrolledCourses.length > 0
        ? `${completedCoursesCount} of ${enrolledCourses.length} enrolled courses completed`
        : "Enroll in a course to start tracking your goal",
  };

  const achievementPercent = Math.min(
    100,
    Math.round((achievement.current / achievement.target) * 100)
  );

  const radialData = useMemo(
    () => [
      {
        name: "Progress",
        value: achievementPercent,
        fill: "#4F46E5",
      },
    ],
    [achievementPercent]
  );

  return (
    <div className="w-full space-y-6">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F6F7FF] to-[#E8EEFF] p-5 sm:p-6">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="space-y-2.5 md:col-span-8">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              Welcome back,{" "}
              <span className="text-primary">{user?.name ?? "Learner"}</span>
            </h1>
            <p className="text-xs text-slate-600 sm:text-sm">
              Track your study streak, course progress, and upcoming lessons in
              one place.
            </p>
            <div className="pt-1">
              <Button
                render={<Link to="/courses" />}
                className="h-9 rounded-none bg-primary px-4 text-xs font-medium text-primary-foreground hover:bg-primary-hover"
              >
                <span>Browse Courses</span>
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </div>

          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroLearningIllustration}
              alt="Student learning online"
              className="h-32 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 Stats Cards */}
      <section aria-label="Learning statistics">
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

      {/* Recharts Analytics Row: Learning Activity + Weekly Goal */}
      <section className="grid gap-5 xl:grid-cols-12">
        <div className="border border-border bg-white p-5 xl:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BarChart2 className="size-4 text-primary" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Learning Activity
                </h2>
                <p className="text-[11px] text-slate-500">
                  Study hours and completed lessons over time
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowHours((v) => !v)}
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  showHours
                    ? "border-primary/40 bg-indigo-50 text-primary"
                    : "border-border bg-white text-slate-500"
                }`}
              >
                <span className="size-2 bg-primary" />
                Hours
              </button>
              <button
                type="button"
                onClick={() => setShowLessons((v) => !v)}
                className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  showLessons
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                    : "border-border bg-white text-slate-500"
                }`}
              >
                <span className="size-2 bg-emerald-500" />
                Lessons
              </button>
              <select
                aria-label="Learning activity timeframe"
                value={range}
                onChange={(e) =>
                  setRange(e.target.value as "7d" | "30d" | "90d")
                }
                className="h-7 border border-border bg-slate-50 px-2 text-[11px] font-medium text-slate-700 focus:border-primary focus:outline-none"
              >
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
              </select>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={activityData}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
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
                {showHours && (
                  <Bar
                    yAxisId="left"
                    dataKey="hours"
                    name="Study Hours"
                    fill="#4F46E5"
                    fillOpacity={0.85}
                    barSize={24}
                  />
                )}
                {showLessons && (
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="lessons"
                    name="Lessons Completed"
                    stroke="#10B981"
                    strokeWidth={2}
                    dot={{ r: 3, fill: "#10B981", strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: "#10B981" }}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Goal Radial Chart */}
        <div className="flex flex-col justify-between border border-border bg-white p-5 xl:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Target className="size-4 text-primary" />
              <h2 className="text-sm font-semibold text-slate-900">
                Weekly Goal
              </h2>
            </div>
            <Link
              to="/student/certificates"
              className="text-xs font-medium text-primary hover:text-primary-hover"
            >
              Certificates
            </Link>
          </div>

          <div className="relative mx-auto h-48 w-full max-w-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                cx="50%"
                cy="50%"
                innerRadius="68%"
                outerRadius="92%"
                barSize={12}
                data={radialData}
                startAngle={90}
                endAngle={-270}
              >
                <PolarAngleAxis
                  type="number"
                  domain={[0, 100]}
                  angleAxisId={0}
                  tick={false}
                />
                <RadialBar
                  background={{ fill: "#EEF2FF" }}
                  dataKey="value"
                  cornerRadius={0}
                />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-semibold text-slate-900">
                {achievementPercent}%
              </span>
              <span className="text-[11px] text-slate-500">
                {achievement.current}/{achievement.target} done
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 border-t border-border pt-3">
            <div className="flex size-9 shrink-0 items-center justify-center bg-amber-50 text-amber-500">
              <Star className="size-4 fill-current" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900">
                {achievement.title}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {achievement.description}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Split: Continue Learning & Recent Activity */}
      <section className="grid gap-5 xl:grid-cols-12">
        <div className="border border-border bg-white p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Continue Learning
              </h2>
              <p className="text-[11px] text-slate-500">
                Pick up where you left off
              </p>
            </div>
            <Link
              to="/student/courses"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-hover"
            >
              <span>View All</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {enrolledQuery.isLoading ? (
            <LoadingState message="Loading your courses..." />
          ) : !continueLearning ? (
            <EmptyState
              title="No enrolled courses yet"
              description="Explore the catalog and enroll in your first course to start learning."
            />
          ) : (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                to={`/student/learn/${continueLearning.slug}`}
                className="group relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-slate-900 sm:w-52"
              >
                <img
                  src={continueLearning.thumbnailUrl}
                  alt={continueLearning.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-slate-950/25">
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary text-white shadow">
                    <Play className="ml-0.5 size-4 fill-current" />
                  </span>
                </span>
              </Link>

              <div className="min-w-0 flex-1 space-y-2">
                <span className="inline-block bg-indigo-50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-primary">
                  {continueLearning.status}
                </span>

                <h3 className="truncate text-sm font-semibold text-slate-900">
                  <Link
                    to={`/courses/${continueLearning.slug}`}
                    className="hover:text-primary"
                  >
                    {continueLearning.title}
                  </Link>
                </h3>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <img
                    src={continueLearning.instructorAvatarUrl}
                    alt={continueLearning.instructorName}
                    className="size-5 rounded-full bg-secondary object-cover"
                  />
                  <span>{continueLearning.instructorName}</span>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <div className="h-2 flex-1 overflow-hidden bg-slate-100">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${continueLearning.progressPercent}%` }}
                    />
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-slate-600">
                    {continueLearning.progressPercent}% Complete
                  </span>
                </div>

                <div className="pt-1">
                  <Button
                    render={
                      <Link to={`/student/learn/${continueLearning.slug}`} />
                    }
                    className="h-9 rounded-none bg-primary px-4 text-xs font-medium text-primary-foreground hover:bg-primary-hover"
                  >
                    <Play className="size-3.5 fill-current" />
                    <span>Resume Lesson</span>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="border border-border bg-white p-5 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Recent Activity
            </h2>
            <Link
              to="/student/courses"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-hover"
            >
              <span>View All</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {recentActivity.length === 0 ? (
            <p className="text-xs text-slate-500">
              Your recent enrollment and completion activity will appear here.
            </p>
          ) : (
            <ul className="space-y-3.5">
              {recentActivity.map((act) => {
                const Icon = ACTIVITY_ICONS[act.icon];
                return (
                  <li key={act.id} className="flex items-start gap-3">
                    <div className="flex size-8 shrink-0 items-center justify-center bg-indigo-50 text-primary">
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0 text-xs">
                      <p className="text-slate-600">
                        {act.description}{" "}
                        <span className="font-medium text-slate-900">
                          {act.highlight}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {act.timeAgo}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
