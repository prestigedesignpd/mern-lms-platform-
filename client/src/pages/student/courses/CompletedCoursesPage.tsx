import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  PlayCircle,
  Star,
  Trophy,
} from "lucide-react";
import { Link } from "react-router-dom";

import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { LoadingState } from "@/components/common/LoadingState";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import { courseService } from "@/services/course.service";

export function CompletedCoursesPage() {
  const enrolledQuery = useQuery({
    queryKey: ["student-enrolled-courses"],
    queryFn: () => courseService.getEnrolledCourses(),
  });

  if (enrolledQuery.isLoading) {
    return <LoadingState message="Loading completed courses..." />;
  }

  const completed = (enrolledQuery.data ?? []).filter(
    (c) => c.status === "Completed"
  );

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="flex items-center gap-4 md:col-span-8">
            <div className="hidden size-12 shrink-0 items-center justify-center rounded-full bg-primary text-white sm:flex">
              <CheckCircle2 className="size-6" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Completed Courses
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                You&apos;ve successfully completed these courses. Great job!
              </p>
            </div>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroLearningIllustration}
              alt="Completed courses illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Completed Courses"
          value={String(completed.length)}
          icon={BookOpen}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-primary"
        />
        <StatsCard
          label="Completion Rate"
          value="100%"
          icon={Trophy}
          iconBgClass="bg-amber-50"
          iconColorClass="text-amber-600"
        />
        <StatsCard
          label="Total Learning Time"
          value="15h 0m"
          icon={Clock}
          iconBgClass="bg-violet-50"
          iconColorClass="text-violet-600"
        />
        <StatsCard
          label="Certificates Earned"
          value={String(completed.length)}
          icon={Star}
          iconBgClass="bg-emerald-50"
          iconColorClass="text-emerald-600"
        />
      </div>

      {/* 2-Column Completed Cards */}
      {completed.length === 0 ? (
        <div className="border border-border bg-white p-10 text-center">
          <p className="text-sm font-semibold text-foreground">
            No completed courses yet.
          </p>
          <Button
            render={<Link to="/student/courses" />}
            className="mt-4 h-9 rounded-none bg-primary px-5 text-xs font-semibold text-primary-foreground"
          >
            Go to My Courses
          </Button>
        </div>
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2">
          {completed.map((course) => (
            <article
              key={course.id}
              className="flex flex-col gap-4 border border-border bg-white p-4 sm:flex-row sm:items-center"
            >
              <img
                src={course.thumbnailUrl}
                alt={course.title}
                className="aspect-[16/10] w-full shrink-0 object-cover sm:w-32"
                loading="lazy"
              />

              <div className="min-w-0 flex-1 space-y-2">
                <span className="inline-flex items-center gap-1 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  <CheckCircle2 className="size-3" />
                  Completed
                </span>

                <h2 className="truncate text-sm font-semibold text-foreground sm:text-base">
                  {course.title}
                </h2>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <img
                    src={course.instructorAvatarUrl}
                    alt={course.instructorName}
                    className="size-5 rounded-full bg-secondary object-cover"
                  />
                  <span>{course.instructorName}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <PlayCircle className="size-3 text-primary" />
                      {course.totalLessons} Lessons
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3" />
                      {course.durationLabel}
                    </span>
                  </div>

                  <Button
                    variant="outline"
                    render={
                      <Link
                        to={`/student/certificates/${
                          course.certificateId ?? "cert-1"
                        }`}
                      />
                    }
                    className="h-8 rounded-none px-3 text-xs font-bold text-primary hover:bg-primary-soft"
                  >
                    <Award className="size-3.5" />
                    <span>View Certificate</span>
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Bottom CTA */}
      <section className="flex flex-col items-start justify-between gap-4 border border-primary/15 bg-surface-lavender/70 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center bg-white text-primary">
            <GraduationCap className="size-5" />
          </div>
          <p className="text-xs font-bold text-foreground sm:text-sm">
            Keep going! Explore more courses to continue your learning journey.
          </p>
        </div>
        <Button
          render={<Link to="/courses" />}
          className="h-9 w-full shrink-0 rounded-none bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:w-auto"
        >
          <span>Browse More Courses</span>
          <ArrowRight className="size-3.5" />
        </Button>
      </section>
    </div>
  );
}
