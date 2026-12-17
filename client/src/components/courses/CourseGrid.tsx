import { SearchX } from "lucide-react";

import { CourseCard } from "@/components/public/CourseCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CourseCardItem } from "@/types/public.types";

interface CourseGridProps {
  courses: CourseCardItem[];
  viewMode?: "grid" | "list";
  onResetFilters?: () => void;
}

export function CourseGrid({
  courses,
  viewMode = "grid",
  onResetFilters,
}: CourseGridProps) {
  if (courses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center border border-border bg-card px-6 py-14 text-center">
        <div className="mb-3 flex size-12 items-center justify-center bg-primary-soft text-primary">
          <SearchX className="size-6" />
        </div>
        <h3 className="text-base font-bold text-foreground">
          No courses match your filters
        </h3>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
          Try adjusting your search keywords, category, or difficulty level to
          discover more programs.
        </p>
        {onResetFilters && (
          <Button
            type="button"
            variant="outline"
            onClick={onResetFilters}
            className="mt-4 h-9 rounded-none text-xs font-semibold"
          >
            Clear All Filters
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid gap-3",
        viewMode === "grid"
          ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
          : "grid-cols-1 sm:grid-cols-2"
      )}
    >
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </div>
  );
}
