import {
  ArrowRight,
  BarChart2,
  Clock,
  LayoutGrid,
  RotateCcw,
  Star,
  Tag,
  Trophy,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  CategoryItem,
  CategoryTone,
  CourseCardItem,
} from "@/types/public.types";

export type PriceFilter = "all" | "free" | "paid";
export type LevelFilter = "all" | CourseCardItem["level"];
export type RatingFilter = "all" | "4.5" | "4.0" | "3.5";
export type DurationFilter = "all" | "short" | "medium" | "long";

interface CourseFiltersProps {
  categories: CategoryItem[];
  categoryCounts: Record<string, number>;
  selectedCategory: "all" | CategoryTone;
  selectedPrice: PriceFilter;
  selectedLevel: LevelFilter;
  selectedRating: RatingFilter;
  selectedDuration: DurationFilter;
  onCategoryChange: (category: "all" | CategoryTone) => void;
  onPriceChange: (price: PriceFilter) => void;
  onLevelChange: (level: LevelFilter) => void;
  onRatingChange: (rating: RatingFilter) => void;
  onDurationChange: (duration: DurationFilter) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

const LEVELS: CourseCardItem["level"][] = [
  "Beginner",
  "Intermediate",
  "Advanced",
];

function RadioIndicator({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
        active
          ? "border-primary bg-primary/10"
          : "border-slate-300 bg-white"
      )}
    >
      {active && <span className="size-2 rounded-full bg-primary" />}
    </span>
  );
}

export function CourseFilters({
  categories,
  categoryCounts,
  selectedCategory,
  selectedPrice,
  selectedLevel,
  selectedRating,
  selectedDuration,
  onCategoryChange,
  onPriceChange,
  onLevelChange,
  onRatingChange,
  onDurationChange,
  onResetFilters,
  hasActiveFilters,
}: CourseFiltersProps) {
  const totalCoursesCount = Object.values(categoryCounts).reduce(
    (sum, count) => sum + count,
    0
  );

  return (
    <div className="space-y-3">
      {/* Main Filter Card */}
      <div className="border border-border bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-extrabold text-foreground">
            <LayoutGrid className="size-4 text-primary" />
            <span>Categories</span>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:text-primary-hover"
            >
              <RotateCcw className="size-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Categories list with radio indicator + right count */}
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onCategoryChange("all")}
            className={cn(
              "flex w-full items-center justify-between px-2.5 py-2 text-left text-xs transition-colors",
              selectedCategory === "all"
                ? "bg-primary-soft/80 font-bold text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <RadioIndicator active={selectedCategory === "all"} />
              <span className="truncate">All Categories</span>
            </span>
            <span className="ml-2 shrink-0 text-[11px] font-semibold">
              {totalCoursesCount}
            </span>
          </button>

          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.tone;
            const count = categoryCounts[cat.tone] ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.tone)}
                className={cn(
                  "flex w-full items-center justify-between px-2.5 py-2 text-left text-xs transition-colors",
                  isSelected
                    ? "bg-primary-soft/80 font-bold text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <RadioIndicator active={isSelected} />
                  <span className="truncate">{cat.name}</span>
                </span>
                <span className="ml-2 shrink-0 text-[11px] font-semibold">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Price Range */}
        <div className="mt-4 border-t border-border/70 pt-4">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-extrabold text-foreground">
            <Tag className="size-4 text-primary" />
            <span>Price Range</span>
          </div>
          <div className="space-y-1">
            {(
              [
                { value: "all", label: "All Prices" },
                { value: "free", label: "Free" },
                { value: "paid", label: "Paid" },
              ] as const
            ).map((option) => {
              const active = selectedPrice === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onPriceChange(option.value)}
                  className={cn(
                    "flex w-full items-center gap-2.5 px-2.5 py-1.5 text-left text-xs transition-colors",
                    active
                      ? "bg-primary-soft/60 font-bold text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <RadioIndicator active={active} />
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Level */}
        <div className="mt-4 border-t border-border/70 pt-4">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-extrabold text-foreground">
            <BarChart2 className="size-4 text-primary" />
            <span>Level</span>
          </div>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => onLevelChange("all")}
              className={cn(
                "flex w-full items-center gap-2.5 px-2.5 py-1.5 text-left text-xs transition-colors",
                selectedLevel === "all"
                  ? "bg-primary-soft/60 font-bold text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <RadioIndicator active={selectedLevel === "all"} />
              <span>All Levels</span>
            </button>
            {LEVELS.map((level) => {
              const active = selectedLevel === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => onLevelChange(level)}
                  className={cn(
                    "flex w-full items-center gap-2.5 px-2.5 py-1.5 text-left text-xs transition-colors",
                    active
                      ? "bg-primary-soft/60 font-bold text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <RadioIndicator active={active} />
                  <span>{level}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Minimum Rating */}
        <div className="mt-4 border-t border-border/70 pt-4">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-extrabold text-foreground">
            <Star className="size-4 text-primary" />
            <span>Rating</span>
          </div>
          <div className="space-y-1">
            {(
              [
                { value: "all", label: "All Ratings" },
                { value: "4.5", label: "4.5★ & up" },
                { value: "4.0", label: "4.0★ & up" },
                { value: "3.5", label: "3.5★ & up" },
              ] as const
            ).map((option) => {
              const active = selectedRating === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onRatingChange(option.value)}
                  className={cn(
                    "flex w-full items-center gap-2.5 px-2.5 py-1.5 text-left text-xs transition-colors",
                    active
                      ? "bg-primary-soft/60 font-bold text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <RadioIndicator active={active} />
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Duration */}
        <div className="mt-4 border-t border-border/70 pt-4">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-extrabold text-foreground">
            <Clock className="size-4 text-primary" />
            <span>Duration</span>
          </div>
          <div className="space-y-1">
            {(
              [
                { value: "all", label: "Any Duration" },
                { value: "short", label: "Short (Under 10h)" },
                { value: "medium", label: "Medium (10h – 20h)" },
                { value: "long", label: "Extended (20h+)" },
              ] as const
            ).map((option) => {
              const active = selectedDuration === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onDurationChange(option.value)}
                  className={cn(
                    "flex w-full items-center gap-2.5 px-2.5 py-1.5 text-left text-xs transition-colors",
                    active
                      ? "bg-primary-soft/60 font-bold text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <RadioIndicator active={active} />
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Promo Card matching design */}
      <div className="lms-cta-gradient p-5 text-center text-white">
        <div className="mx-auto mb-3 flex size-10 items-center justify-center bg-white/15 text-amber-300">
          <Trophy className="size-5" />
        </div>
        <h3 className="text-base font-extrabold tracking-tight">
          Learn Without Limits
        </h3>
        <p className="mt-1 text-xs text-indigo-100">
          Get unlimited access to all courses.
        </p>
        <div className="mt-4">
          <Button
            render={<Link to="/pricing" />}
            className="h-9 w-full rounded-none bg-white text-xs font-bold text-primary hover:bg-indigo-50"
          >
            <span>Go Premium</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
