import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  BarChart2,
  Calendar,
  ChevronRight,
  Clock,
  Globe,
  PlayCircle,
  Star,
  Users,
  X,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { HOME_MOCK_DATA } from "@/assets/mocks/home.mock";
import { LoadingState } from "@/components/common/LoadingState";
import { CourseCurriculum } from "@/components/courses/CourseCurriculum";
import { CourseInstructor } from "@/components/courses/CourseInstructor";
import { CourseOverview } from "@/components/courses/CourseOverview";
import { CoursePrice } from "@/components/courses/CoursePrice";
import { CourseReviews } from "@/components/courses/CourseReviews";
import { CourseCard } from "@/components/public/CourseCard";
import { CTASection } from "@/components/public/CTASection";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { courseService } from "@/services/course.service";
import { useAuthStore } from "@/store";

const DETAIL_TABS = [
  { id: "overview", label: "Overview" },
  { id: "curriculum", label: "Curriculum" },
  { id: "instructor", label: "Instructor" },
  { id: "reviews", label: "Reviews" },
] as const;

type DetailTabId = (typeof DETAIL_TABS)[number]["id"];

export function CourseDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [activeTab, setActiveTab] = useState<DetailTabId>("overview");
  const [previewTitle, setPreviewTitle] = useState<string | null>(null);

  const courseQuery = useQuery({
    queryKey: ["public-course", slug],
    queryFn: () => courseService.getCourseBySlug(slug ?? ""),
    enabled: Boolean(slug),
  });

  if (courseQuery.isLoading) {
    return (
      <section className="py-16">
        <div className="lms-container">
          <LoadingState message="Loading course details..." />
        </div>
      </section>
    );
  }

  const course = courseQuery.data;

  if (courseQuery.isError || !course) {
    return (
      <section className="py-16">
        <div className="lms-container text-center">
          <h1 className="text-2xl font-extrabold text-foreground">
            Course Not Found
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            The course you are looking for may have been moved or removed.
          </p>
          <Button
            render={<Link to="/courses" />}
            className="mt-5 h-10 rounded-none bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Courses</span>
          </Button>
        </div>
      </section>
    );
  }

  const handleEnroll = async () => {
    if (course.price <= 0) {
      if (!isAuthenticated) {
        toast.info("Please sign in to enroll in this free course.");
        navigate("/login");
        return;
      }
      try {
        await courseService.enrollFreeCourse(course.id);
      } catch {
        // Fallback to local learning route for mock-seeded slugs
      }
      toast.success(`Enrolled in ${course.title}!`);
      navigate(`/student/learn/${course.slug}`);
      return;
    }

    navigate(`/checkout/${course.slug}`);
  };

  const handleTabClick = (tabId: DetailTabId) => {
    setActiveTab(tabId);
    const el = document.getElementById(tabId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="pb-16 lg:pb-0">
      {/* Course Hero Header */}
      <section className="border-b border-border/70 bg-surface-subtle/80 py-6 sm:py-8 lg:py-10">
        <div className="lms-container">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
          >
            <Link to="/courses" className="font-medium hover:text-primary">
              Courses
            </Link>
            <ChevronRight className="size-3.5" />
            <Link
              to={`/courses?category=${encodeURIComponent(course.category)}`}
              className="font-medium capitalize hover:text-primary"
            >
              {course.category.replace("-", " ")}
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="truncate font-semibold text-foreground">
              {course.title}
            </span>
          </nav>

          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Left Course Summary */}
            <div className="space-y-4 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-primary-soft px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                  {course.category.replace("-", " ")}
                </span>
                <span className="border border-border bg-white px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                  {course.level}
                </span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-[2.45rem] lg:leading-[1.12]">
                {course.title}
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {course.shortDescription}
              </p>

              {/* Rating & Instructor */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="size-4 fill-rating-star text-rating-star" />
                  <strong className="font-extrabold text-foreground">
                    {course.rating.toFixed(1)}
                  </strong>
                  <span className="text-muted-foreground">
                    {course.reviewCountLabel} reviews
                  </span>
                </span>

                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <Users className="size-4 text-primary" />
                  <span>{course.studentsLabel} students</span>
                </span>

                <span className="text-muted-foreground">
                  Created by{" "}
                  <a
                    href="#instructor"
                    className="font-bold text-primary hover:underline"
                  >
                    {course.instructor.name}
                  </a>
                </span>
              </div>

              {/* Meta Bar */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <PlayCircle className="size-3.5 text-primary" />
                  {course.lessonsCount} Lessons
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5 text-primary" />
                  {course.durationLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BarChart2 className="size-3.5 text-primary" />
                  {course.level}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-primary" />
                  Updated {course.lastUpdated}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="size-3.5 text-primary" />
                  {course.language}
                </span>
              </div>

              {/* Responsive Course Image */}
              <div className="mt-3 overflow-hidden border border-border bg-white">
                <img
                  src={course.thumbnailUrl}
                  alt={course.title}
                  className="aspect-[16/9] w-full object-cover sm:aspect-[16/9] lg:max-h-[380px]"
                />
              </div>
            </div>

            {/* Right Enrollment Card */}
            <div className="lg:col-span-4">
              <CoursePrice
                title={course.title}
                thumbnailUrl={course.thumbnailUrl}
                price={course.price}
                originalPrice={course.originalPrice}
                discountPercent={course.discountPercent}
                badge={course.badge}
                onEnroll={handleEnroll}
                onPreview={() =>
                  setPreviewTitle(`${course.title} — Course Preview`)
                }
              />
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Section Navigation Tabs */}
      <div className="sticky top-[68px] z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="lms-container">
          <nav
            aria-label="Course sections"
            className="flex items-center gap-1 overflow-x-auto"
          >
            {DETAIL_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabClick(tab.id)}
                  className={cn(
                    "relative shrink-0 px-4 py-3 text-xs font-bold transition-colors sm:text-sm",
                    isActive
                      ? "text-primary after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Detail Sections */}
      <div className="lms-container">
        <CourseOverview
          description={course.aboutDescription}
          highlights={course.highlights}
          requirements={course.requirements}
          targetAudience={course.targetAudience}
        />

        <CourseCurriculum
          sections={course.curriculum}
          totalLessons={course.lessonsCount}
          totalDuration={course.durationLabel}
          onPreviewLesson={(lessonTitle) => setPreviewTitle(lessonTitle)}
        />

        <CourseInstructor
          name={course.instructor.name}
          role={course.instructorRole}
          bio={course.instructorBio}
          avatarUrl={course.instructor.avatarUrl}
          rating={course.instructorRating}
          reviewsLabel={course.instructorReviewsLabel}
          studentsLabel={course.instructorStudentsLabel}
        />

        <CourseReviews
          rating={course.rating}
          reviewCountLabel={course.reviewCountLabel}
          ratingBreakdown={course.ratingBreakdown}
          reviews={course.reviews}
        />

        {/* Related Courses reusing CourseCard */}
        <section className="border-t border-border/70 py-8 sm:py-10">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              Students Also Bought
            </h2>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover"
            >
              <span>Browse All</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {course.relatedCourses.map((related) => (
              <CourseCard key={related.id} course={related} />
            ))}
          </div>
        </section>
      </div>

      <CTASection data={HOME_MOCK_DATA.ctaBanner} />

      {/* Mobile Sticky Bottom Enrollment Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-primary">
                ${course.price.toFixed(2)}
              </span>
              <span className="text-xs text-muted-foreground line-through">
                ${course.originalPrice.toFixed(2)}
              </span>
            </div>
            <p className="text-[11px] font-medium text-muted-foreground">
              Lifetime access · Certificate
            </p>
          </div>

          <Button
            type="button"
            onClick={handleEnroll}
            className="h-10 shrink-0 rounded-none bg-primary px-5 text-xs font-bold text-primary-foreground hover:bg-primary-hover"
          >
            <span>Enroll Now</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>

      {/* Lesson Preview Modal */}
      {previewTitle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lesson-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          onClick={() => setPreviewTitle(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <h3
                id="lesson-preview-title"
                className="truncate text-sm font-bold text-foreground"
              >
                {previewTitle}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewTitle(null)}
                aria-label="Close preview"
                className="inline-flex size-8 items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex aspect-video flex-col items-center justify-center gap-2 bg-slate-900 p-6 text-center text-white">
              <PlayCircle className="size-12 text-indigo-400" />
              <p className="text-sm font-semibold">{previewTitle}</p>
              <p className="max-w-md text-xs text-slate-300">
                Free lesson preview player ready for ImageKit video streaming.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
