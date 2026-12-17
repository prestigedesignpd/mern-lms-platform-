import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";

import { HOME_MOCK_DATA } from "@/assets/mocks/home.mock";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingState } from "@/components/common/LoadingState";
import { CourseCard } from "@/components/public/CourseCard";
import { CTASection } from "@/components/public/CTASection";
import { HeroSection } from "@/components/public/HeroSection";
import { InstructorCard } from "@/components/public/InstructorCard";
import { SectionHeader } from "@/components/public/SectionHeader";
import { TestimonialCard } from "@/components/public/TestimonialCard";
import { WhyChooseSection } from "@/components/public/WhyChooseSection";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  courseService,
  mapServerCourseToCardItem,
  toCategoryTone,
} from "@/services/course.service";
import type { CategoryItem, CategoryTone } from "@/types/public.types";

const INITIAL_VISIBLE_PROGRAMS = 8;

export function HomePage() {
  const { t } = useTranslation();
  const [isVideoPreviewOpen, setIsVideoPreviewOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<"all" | CategoryTone>(
    "all"
  );
  const [showAllPrograms, setShowAllPrograms] = useState(false);

  const {
    hero,
    whyChoose,
    testimonials,
    ctaBanner,
  } = HOME_MOCK_DATA;

  const instructorsQuery = useQuery({
    queryKey: ["public-instructors"],
    queryFn: () => courseService.getInstructors(),
  });
  const topInstructors = (instructorsQuery.data ?? []).slice(0, 4);

  const categoriesQuery = useQuery({
    queryKey: ["public-categories"],
    queryFn: () => courseService.getCategories(),
  });

  const coursesQuery = useQuery({
    queryKey: ["public-courses"],
    queryFn: () => courseService.getCourses({ limit: 50 }),
  });

  const categories: CategoryItem[] = useMemo(
    () =>
      (categoriesQuery.data ?? []).map((cat) => ({
        id: cat.id,
        slug: cat.slug,
        name: cat.name,
        tone: toCategoryTone(cat.slug),
        courseCount: cat.coursesCount,
      })),
    [categoriesQuery.data]
  );

  const popularCourses = useMemo(
    () => (coursesQuery.data?.items ?? []).map(mapServerCourseToCardItem),
    [coursesQuery.data]
  );

  const filteredPrograms = useMemo(() => {
    if (selectedCategory === "all") {
      return popularCourses;
    }
    return popularCourses.filter((course) => course.category === selectedCategory);
  }, [popularCourses, selectedCategory]);

  const visiblePrograms = showAllPrograms
    ? filteredPrograms
    : filteredPrograms.slice(0, INITIAL_VISIBLE_PROGRAMS);

  const hasMorePrograms = filteredPrograms.length > INITIAL_VISIBLE_PROGRAMS;

  const handleCategoryChange = (category: "all" | CategoryTone) => {
    setSelectedCategory(category);
    setShowAllPrograms(false);
  };

  return (
    <>
      <HeroSection
        data={hero}
        onWatchVideo={() => setIsVideoPreviewOpen(true)}
      />

      {/* Popular Programs (Centered header & tabs, sharp minimalist cards, tight spacing) */}
      <section className="border-t border-border/60 bg-surface-subtle/50 py-12 sm:py-14">
        <div className="lms-container">
          <SectionHeader
            align="center"
            title={t("course.popularPrograms")}
            actionLabel={t("course.viewAllCourses")}
            actionHref="/courses"
          />

          <div
            role="tablist"
            aria-label="Filter programs by category"
            className="mx-auto mb-7 flex max-w-4xl flex-wrap items-center justify-center gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => handleCategoryChange("all")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-none border px-3.5 py-2 text-xs font-semibold transition-colors",
                selectedCategory === "all"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground"
              )}
            >
              <span>{t("course.all")}</span>
              <span
                className={cn(
                  "px-1.5 py-0.2 text-[10px] font-bold",
                  selectedCategory === "all"
                    ? "bg-white/20 text-white"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {popularCourses.length}
              </span>
            </button>
            {categories.map((cat) => {
              const count = popularCourses.filter(
                (c) => c.category === cat.tone
              ).length;
              const isActive = selectedCategory === cat.tone;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleCategoryChange(cat.tone)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-none border px-3.5 py-2 text-xs font-semibold transition-colors",
                    isActive
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                  )}
                >
                  <span>{cat.name}</span>
                  <span
                    className={cn(
                      "px-1.5 py-0.2 text-[10px] font-bold",
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {coursesQuery.isLoading ? (
            <LoadingState message="Loading live courses..." />
          ) : visiblePrograms.length === 0 ? (
            <EmptyState
              title="No published courses yet"
              description="Once an educator creates a course and an admin approves it, it will appear here automatically."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {visiblePrograms.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}

          {hasMorePrograms && (
            <div className="mt-7 flex justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAllPrograms((prev) => !prev)}
                className="h-10 rounded-none border-foreground/25 px-6 text-xs font-bold uppercase tracking-wider hover:bg-foreground hover:text-background"
              >
                {showAllPrograms
                  ? "Show Fewer Programs"
                  : `Show All ${filteredPrograms.length} Programs`}
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Our LMS? */}
      <WhyChooseSection data={whyChoose} />

      {/* Our Top Instructors */}
      <section className="py-12 sm:py-14">
        <div className="lms-container">
          <SectionHeader
            align="center"
            title={t("home.topInstructorsTitle")}
            subtitle={t("home.topInstructorsSubtitle")}
            actionLabel={t("home.viewAllInstructors")}
            actionHref="/instructors"
          />

          {instructorsQuery.isLoading ? (
            <LoadingState message="Loading instructors..." />
          ) : topInstructors.length === 0 ? (
            <EmptyState
              title="No instructors yet"
              description="Educators who register on the platform will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {topInstructors.map((instructor) => (
                <InstructorCard key={instructor.id} instructor={instructor} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Learner Stories */}
      <section className="border-t border-border/70 bg-surface-subtle py-12 sm:py-14">
        <div className="lms-container">
          <SectionHeader
            align="center"
            title={t("home.testimonialsTitle")}
            subtitle={t("home.testimonialsSubtitle")}
          />

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial.id} testimonial={testimonial} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <CTASection data={ctaBanner} />

      {/* Lightweight Platform Intro Modal */}
      {isVideoPreviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="intro-video-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          onClick={() => setIsVideoPreviewOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-none border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <h3
                id="intro-video-title"
                className="text-sm font-bold text-foreground"
              >
                Platform Walkthrough
              </h3>
              <button
                type="button"
                onClick={() => setIsVideoPreviewOpen(false)}
                aria-label="Close video preview"
                className="inline-flex size-8 items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex aspect-video flex-col items-center justify-center gap-2 bg-slate-900 p-6 text-center text-white">
              <p className="text-base font-semibold">
                LMS Interactive Learning Preview
              </p>
              <p className="max-w-md text-xs text-slate-300">
                Connect your ImageKit intro video URL here once media assets are
                configured.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
