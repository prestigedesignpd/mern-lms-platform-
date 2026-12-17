import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  GraduationCap,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";

import { useQuery } from "@tanstack/react-query";
import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import {
  CourseFilters,
  type DurationFilter,
  type LevelFilter,
  type PriceFilter,
  type RatingFilter,
} from "@/components/courses/CourseFilters";
import { CourseGrid } from "@/components/courses/CourseGrid";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/Pagination";
import { cn } from "@/lib/utils";
import {
  courseService,
  mapServerCourseToCardItem,
  toCategoryTone,
} from "@/services/course.service";
import type { CategoryItem, CategoryTone } from "@/types/public.types";

type SortOption = "popular" | "rating" | "price-asc" | "price-desc";

const COURSES_PER_PAGE = 9;

function parseDurationHours(durationLabel: string): number {
  const match = durationLabel.match(/(\d+)h/);
  return match ? Number(match[1]) : 0;
}

export function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get("q") ?? "";
  const initialCategoryParam = searchParams.get("category");

  const validCategoryTones = useMemo(
    () =>
      new Set<CategoryTone>([
        "programming",
        "design",
        "business",
        "marketing",
        "data-science",
        "personal-development",
        "cloud-devops",
        "ai-ml",
      ]),
    []
  );

  const initialCategory: "all" | CategoryTone =
    initialCategoryParam &&
    validCategoryTones.has(initialCategoryParam as CategoryTone)
      ? (initialCategoryParam as CategoryTone)
      : "all";

  const [searchInput, setSearchInput] = useState(initialQuery);
  const [appliedSearch, setAppliedSearch] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | CategoryTone
  >(initialCategory);
  const [selectedPrice, setSelectedPrice] = useState<PriceFilter>("all");
  const [selectedLevel, setSelectedLevel] = useState<LevelFilter>("all");
  const [selectedRating, setSelectedRating] = useState<RatingFilter>("all");
  const [selectedDuration, setSelectedDuration] =
    useState<DurationFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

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

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const course of popularCourses) {
      counts[course.category] = (counts[course.category] ?? 0) + 1;
    }
    return counts;
  }, [popularCourses]);

  const filteredCourses = useMemo(() => {
    const query = appliedSearch.trim().toLowerCase();

    const filtered = popularCourses.filter((course) => {
      if (selectedCategory !== "all" && course.category !== selectedCategory) {
        return false;
      }
      if (selectedPrice === "free" && course.price > 0) {
        return false;
      }
      if (selectedPrice === "paid" && course.price === 0) {
        return false;
      }
      if (selectedLevel !== "all" && course.level !== selectedLevel) {
        return false;
      }
      if (selectedRating !== "all" && course.rating < Number(selectedRating)) {
        return false;
      }
      if (selectedDuration !== "all") {
        const hours = parseDurationHours(course.durationLabel);
        if (selectedDuration === "short" && hours >= 10) {
          return false;
        }
        if (selectedDuration === "medium" && (hours < 10 || hours > 20)) {
          return false;
        }
        if (selectedDuration === "long" && hours <= 20) {
          return false;
        }
      }
      if (query) {
        const matchesTitle = course.title.toLowerCase().includes(query);
        const matchesInstructor = course.instructor.name
          .toLowerCase()
          .includes(query);
        const matchesCategory = course.category.toLowerCase().includes(query);
        if (!matchesTitle && !matchesInstructor && !matchesCategory) {
          return false;
        }
      }
      return true;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "popular":
      default:
        break;
    }
    return sorted;
  }, [
    popularCourses,
    appliedSearch,
    selectedCategory,
    selectedPrice,
    selectedLevel,
    selectedRating,
    selectedDuration,
    sortBy,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCourses.length / COURSES_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedCourses = useMemo(() => {
    const start = (safePage - 1) * COURSES_PER_PAGE;
    return filteredCourses.slice(start, start + COURSES_PER_PAGE);
  }, [filteredCourses, safePage]);

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) +
    (selectedPrice !== "all" ? 1 : 0) +
    (selectedLevel !== "all" ? 1 : 0) +
    (selectedRating !== "all" ? 1 : 0) +
    (selectedDuration !== "all" ? 1 : 0) +
    (appliedSearch.trim() ? 1 : 0);

  const syncUrlParams = (nextQ: string, nextCat: "all" | CategoryTone) => {
    const next = new URLSearchParams();
    if (nextQ.trim()) {
      next.set("q", nextQ.trim());
    }
    if (nextCat !== "all") {
      next.set("category", nextCat);
    }
    setSearchParams(next, { replace: true });
  };

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAppliedSearch(searchInput);
    setCurrentPage(1);
    syncUrlParams(searchInput, selectedCategory);
  };

  const handleCategoryChange = (category: "all" | CategoryTone) => {
    setSelectedCategory(category);
    setCurrentPage(1);
    syncUrlParams(appliedSearch, category);
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setSelectedCategory("all");
    setSelectedPrice("all");
    setSelectedLevel("all");
    setSelectedRating("all");
    setSelectedDuration("all");
    setSortBy("popular");
    setCurrentPage(1);
    setSearchParams({}, { replace: true });
  };

  const startItem =
    filteredCourses.length === 0 ? 0 : (safePage - 1) * COURSES_PER_PAGE + 1;
  const endItem = Math.min(safePage * COURSES_PER_PAGE, filteredCourses.length);

  return (
    <>
      {/* Compact Hero Banner */}
      <section className="relative overflow-hidden bg-surface-subtle/70 py-5 sm:py-6 lg:py-7">
        <div className="lms-container grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              All <span className="text-primary">Courses</span>
            </h1>
            <p className="max-w-lg text-xs text-muted-foreground sm:text-sm">
              Explore our wide range of courses and start learning today.
            </p>

            <form
              onSubmit={handleSearchSubmit}
              className="flex max-w-xl flex-col gap-2 pt-0.5 sm:flex-row"
            >
              <label htmlFor="courses-page-search" className="sr-only">
                Search for courses
              </label>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="courses-page-search"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search for courses..."
                  className="h-11 w-full border border-border bg-white pl-10 pr-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none sm:h-10 sm:text-sm"
                />
              </div>
              <Button
                type="submit"
                className="h-11 rounded-none bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:h-10"
              >
                Search
              </Button>
            </form>
          </div>

          <div className="hidden lg:col-span-4 lg:flex lg:justify-end">
            <img
              src={heroLearningIllustration}
              alt="Student learning online"
              className="h-36 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* Main Catalog: Mobile-first Filters + CourseGrid */}
      <section className="py-6 sm:py-8">
        <div className="lms-container">
          {/* Mobile / Tablet Filter Trigger Bar */}
          <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
            <p className="text-xs font-medium text-muted-foreground">
              Showing{" "}
              <strong className="text-foreground">
                {startItem}–{endItem}
              </strong>{" "}
              of{" "}
              <strong className="text-foreground">
                {filteredCourses.length}
              </strong>{" "}
              courses
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="h-10 rounded-none px-3.5 text-xs font-semibold"
            >
              <SlidersHorizontal className="size-3.5" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="ml-1 inline-flex size-4 items-center justify-center bg-primary text-[10px] font-bold text-primary-foreground">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:col-span-3 lg:block">
              <CourseFilters
                categories={categories}
                categoryCounts={categoryCounts}
                selectedCategory={selectedCategory}
                selectedPrice={selectedPrice}
                selectedLevel={selectedLevel}
                selectedRating={selectedRating}
                selectedDuration={selectedDuration}
                onCategoryChange={handleCategoryChange}
                onPriceChange={(price) => {
                  setSelectedPrice(price);
                  setCurrentPage(1);
                }}
                onLevelChange={(level) => {
                  setSelectedLevel(level);
                  setCurrentPage(1);
                }}
                onRatingChange={(rating) => {
                  setSelectedRating(rating);
                  setCurrentPage(1);
                }}
                onDurationChange={(duration) => {
                  setSelectedDuration(duration);
                  setCurrentPage(1);
                }}
                onResetFilters={handleResetFilters}
                hasActiveFilters={activeFilterCount > 0}
              />
            </aside>

            {/* Mobile / Tablet Slide-Down Filter Panel */}
            {mobileFiltersOpen && (
              <div className="lg:hidden">
                <div className="mb-4 border border-border bg-surface-subtle p-3">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                      Filter Courses
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(false)}
                      aria-label="Close filters"
                      className="inline-flex size-8 items-center justify-center text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-4" />
                    </button>
                  </div>

                  <CourseFilters
                    categories={categories}
                    categoryCounts={categoryCounts}
                    selectedCategory={selectedCategory}
                    selectedPrice={selectedPrice}
                    selectedLevel={selectedLevel}
                    selectedRating={selectedRating}
                    selectedDuration={selectedDuration}
                    onCategoryChange={handleCategoryChange}
                    onPriceChange={(price) => {
                      setSelectedPrice(price);
                      setCurrentPage(1);
                    }}
                    onLevelChange={(level) => {
                      setSelectedLevel(level);
                      setCurrentPage(1);
                    }}
                    onRatingChange={(rating) => {
                      setSelectedRating(rating);
                      setCurrentPage(1);
                    }}
                    onDurationChange={(duration) => {
                      setSelectedDuration(duration);
                      setCurrentPage(1);
                    }}
                    onResetFilters={handleResetFilters}
                    hasActiveFilters={activeFilterCount > 0}
                  />

                  <Button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="mt-3 h-10 w-full rounded-none bg-foreground text-xs font-bold text-background"
                  >
                    Show {filteredCourses.length} Results
                  </Button>
                </div>
              </div>
            )}

            {/* Right Course Grid & Controls */}
            <div className="lg:col-span-9">
              <div className="mb-4 flex flex-col gap-3 border-b border-border/70 pb-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="hidden text-xs font-medium text-muted-foreground lg:block">
                  Showing{" "}
                  <strong className="text-foreground">
                    {startItem}–{endItem}
                  </strong>{" "}
                  of{" "}
                  <strong className="text-foreground">
                    {filteredCourses.length}
                  </strong>{" "}
                  courses
                </p>

                <div className="flex items-center justify-between gap-2.5 sm:ml-auto sm:justify-end">
                  <label className="flex flex-1 items-center gap-2 text-xs text-muted-foreground sm:flex-initial">
                    <span className="shrink-0">Sort by:</span>
                    <select
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value as SortOption);
                        setCurrentPage(1);
                      }}
                      className="h-10 w-full border border-border bg-card px-2.5 text-xs font-semibold text-foreground focus:border-primary focus:outline-none sm:h-9 sm:w-auto"
                    >
                      <option value="popular">Most Popular</option>
                      <option value="rating">Highest Rated</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                    </select>
                  </label>

                  <div className="flex shrink-0 items-center border border-border bg-card">
                    <button
                      type="button"
                      onClick={() => setViewMode("grid")}
                      aria-label="Grid view"
                      aria-pressed={viewMode === "grid"}
                      className={cn(
                        "inline-flex size-10 items-center justify-center transition-colors sm:size-9",
                        viewMode === "grid"
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <LayoutGrid className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode("list")}
                      aria-label="Compact 2-column view"
                      aria-pressed={viewMode === "list"}
                      className={cn(
                        "inline-flex size-10 items-center justify-center transition-colors sm:size-9",
                        viewMode === "list"
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <List className="size-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Active Filter Chips */}
              {activeFilterCount > 0 && (
                <div className="mb-4 flex flex-wrap items-center gap-1.5">
                  {appliedSearch.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchInput("");
                        setAppliedSearch("");
                        setCurrentPage(1);
                        syncUrlParams("", selectedCategory);
                      }}
                      className="inline-flex items-center gap-1 border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground hover:border-foreground/40"
                    >
                      <span>Search: &ldquo;{appliedSearch.trim()}&rdquo;</span>
                      <X className="size-3" />
                    </button>
                  )}
                  {selectedCategory !== "all" && (
                    <button
                      type="button"
                      onClick={() => handleCategoryChange("all")}
                      className="inline-flex items-center gap-1 border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground hover:border-foreground/40"
                    >
                      <span className="capitalize">
                        {selectedCategory.replace("-", " ")}
                      </span>
                      <X className="size-3" />
                    </button>
                  )}
                  {selectedPrice !== "all" && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPrice("all");
                        setCurrentPage(1);
                      }}
                      className="inline-flex items-center gap-1 border border-border bg-card px-2.5 py-1 text-[11px] font-semibold capitalize text-foreground hover:border-foreground/40"
                    >
                      <span>{selectedPrice}</span>
                      <X className="size-3" />
                    </button>
                  )}
                  {selectedLevel !== "all" && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedLevel("all");
                        setCurrentPage(1);
                      }}
                      className="inline-flex items-center gap-1 border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground hover:border-foreground/40"
                    >
                      <span>{selectedLevel}</span>
                      <X className="size-3" />
                    </button>
                  )}
                  {selectedRating !== "all" && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRating("all");
                        setCurrentPage(1);
                      }}
                      className="inline-flex items-center gap-1 border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground hover:border-foreground/40"
                    >
                      <span>{selectedRating}★ &amp; up</span>
                      <X className="size-3" />
                    </button>
                  )}
                  {selectedDuration !== "all" && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDuration("all");
                        setCurrentPage(1);
                      }}
                      className="inline-flex items-center gap-1 border border-border bg-card px-2.5 py-1 text-[11px] font-semibold capitalize text-foreground hover:border-foreground/40"
                    >
                      <span>{selectedDuration} duration</span>
                      <X className="size-3" />
                    </button>
                  )}
                </div>
              )}

              {/* Reuses HomePage's CourseCard */}
              {coursesQuery.isLoading ? (
                <LoadingState message="Loading live courses..." />
              ) : coursesQuery.isError ? (
                <ErrorState
                  description="Unable to load courses from the server."
                  onRetry={() => coursesQuery.refetch()}
                />
              ) : popularCourses.length === 0 ? (
                <EmptyState
                  title="No published courses yet"
                  description="Once an educator creates a course and an admin approves it, it will appear here automatically."
                />
              ) : (
                <CourseGrid
                  courses={paginatedCourses}
                  viewMode={viewMode}
                  onResetFilters={handleResetFilters}
                />
              )}

              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                onPageChange={(page) => {
                  setCurrentPage(page);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Dark Pre-Footer CTA Strip */}
      <section className="border-t border-white/10 bg-[#151C36] py-8 text-white">
        <div className="lms-container flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex size-10 shrink-0 items-center justify-center bg-white/10 text-indigo-300">
              <GraduationCap className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight sm:text-lg">
                Ready to start learning?
              </h2>
              <p className="text-xs text-slate-300 sm:text-sm">
                Join over 50,000+ learners and build a better future today.
              </p>
            </div>
          </div>

          <Button
            render={<Link to="/register" />}
            className="h-11 w-full shrink-0 rounded-none bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:h-10 sm:w-auto"
          >
            <span>Get Started Free</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </section>
    </>
  );
}
