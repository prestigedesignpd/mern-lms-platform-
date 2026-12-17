import { useState } from "react";
import { ChevronDown, ChevronUp, Folder, Lock, PlayCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import type { CourseCurriculumSection } from "@/types/public.types";

interface CourseCurriculumProps {
  sections: CourseCurriculumSection[];
  totalLessons: number;
  totalDuration: string;
  onPreviewLesson?: (lessonTitle: string) => void;
}

export function CourseCurriculum({
  sections,
  totalLessons,
  totalDuration,
  onPreviewLesson,
}: CourseCurriculumProps) {
  const [expandedIds, setExpandedIds] = useState<string[]>(() =>
    sections[0] ? [sections[0].id] : []
  );

  const allExpanded =
    sections.length > 0 && expandedIds.length === sections.length;

  const toggleSection = (sectionId: string) => {
    setExpandedIds((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const handleToggleAll = () => {
    if (allExpanded) {
      setExpandedIds([]);
    } else {
      setExpandedIds(sections.map((s) => s.id));
    }
  };

  return (
    <section
      id="curriculum"
      className="scroll-mt-24 border-t border-border/70 py-8 sm:py-10"
    >
      <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            Course Curriculum
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {sections.length} sections · {totalLessons} lessons · {totalDuration}{" "}
            total length
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleAll}
          className="inline-flex items-center gap-1.5 self-start text-xs font-bold text-primary hover:text-primary-hover sm:self-auto"
        >
          <span>{allExpanded ? "Collapse All" : "Expand All"}</span>
          {allExpanded ? (
            <ChevronUp className="size-4" />
          ) : (
            <ChevronDown className="size-4" />
          )}
        </button>
      </div>

      <div className="divide-y divide-border border border-border bg-card">
        {sections.map((section) => {
          const isOpen = expandedIds.includes(section.id);
          return (
            <div key={section.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleSection(section.id)}
                className={cn(
                  "flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-muted/60",
                  isOpen && "bg-surface-subtle"
                )}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Folder className="size-4 shrink-0 fill-primary/20 text-primary" />
                  <span className="truncate text-sm font-bold text-foreground">
                    {section.title}
                  </span>
                </span>

                <span className="flex shrink-0 items-center gap-3 text-xs font-medium text-muted-foreground">
                  <span>{section.lessonsCount} Lessons</span>
                  {isOpen ? (
                    <ChevronUp className="size-4" />
                  ) : (
                    <ChevronDown className="size-4" />
                  )}
                </span>
              </button>

              {isOpen && (
                <ul className="divide-y divide-border/60 border-t border-border/70 bg-white">
                  {section.lessons.map((lesson) => (
                    <li
                      key={lesson.id}
                      className="flex items-center justify-between gap-3 px-4 py-3 pl-9 text-xs sm:pl-11"
                    >
                      <span className="flex min-w-0 items-center gap-2.5 text-foreground">
                        {lesson.isPreview ? (
                          <PlayCircle className="size-4 shrink-0 text-primary" />
                        ) : (
                          <Lock className="size-3.5 shrink-0 text-muted-foreground" />
                        )}
                        <span className="truncate font-medium">
                          {lesson.title}
                        </span>
                      </span>

                      <span className="flex shrink-0 items-center gap-2.5">
                        {lesson.isPreview && (
                          <button
                            type="button"
                            onClick={() => onPreviewLesson?.(lesson.title)}
                            className="bg-primary-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary hover:bg-primary hover:text-primary-foreground"
                          >
                            Preview
                          </button>
                        )}
                        <span className="text-muted-foreground">
                          {lesson.duration}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
