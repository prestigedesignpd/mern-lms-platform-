import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  FileText,
  HelpCircle,
  ListChecks,
  Maximize2,
  Pause,
  Play,
  StickyNote,
  Video,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { LessonQuizPanel } from "@/components/courses/LessonQuizPanel";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { courseService } from "@/services/course.service";
import { uploadService } from "@/services/upload.service";
import type {
  LearningLessonItem,
  LearningModuleItem,
} from "@/types/student.types";

type LessonTab = "overview" | "quiz" | "notes" | "resources";

function getEmbedVideoUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtu.be") {
      const id = parsed.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname.startsWith("/embed/")) return url;
      const v = parsed.searchParams.get("v");
      return v ? `https://www.youtube.com/embed/${v}` : null;
    }
    if (host === "vimeo.com") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
    if (host === "loom.com" && parsed.pathname.startsWith("/share/")) {
      const id = parsed.pathname.replace("/share/", "").split("/")[0];
      return id ? `https://www.loom.com/embed/${id}` : null;
    }
    return null;
  } catch {
    return null;
  }
}

export function LearnPage() {
  const { slug } = useParams<{ slug: string }>();
  const queryClient = useQueryClient();

  const courseQuery = useQuery({
    queryKey: ["learn-course", slug],
    queryFn: () => courseService.getCourseBySlug(slug ?? ""),
    enabled: Boolean(slug),
  });

  const [completedOverrides, setCompletedOverrides] = useState<
    Record<string, boolean>
  >({});
  const [expandedModuleIds, setExpandedModuleIds] = useState<string[]>([]);
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<LessonTab>("overview");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [notesByLesson, setNotesByLesson] = useState<Record<string, string>>({});

  const course = courseQuery.data;

  const progressQuery = useQuery({
    queryKey: ["learn-progress", course?.id],
    queryFn: () => courseService.getCourseProgress(course?.id ?? ""),
    enabled: Boolean(course?.id),
    retry: false,
  });

  useEffect(() => {
    if (!course?.id) return;
    try {
      const saved = localStorage.getItem(`lms_notes_${course.id}`);
      if (saved) {
        setNotesByLesson(JSON.parse(saved) as Record<string, string>);
      }
    } catch {
      // Ignore storage read errors
    }
  }, [course?.id]);

  useEffect(() => {
    const progress = progressQuery.data;
    if (!progress) return;
    setCompletedOverrides((prev) => {
      const merged = { ...prev };
      for (const id of progress.completedLessonIds) {
        if (merged[id] === undefined) {
          merged[id] = true;
        }
      }
      return merged;
    });
    if (progress.lastLessonId && !selectedLessonId) {
      setSelectedLessonId(progress.lastLessonId);
    }
  }, [progressQuery.data, selectedLessonId]);

  const modules: LearningModuleItem[] = useMemo(() => {
    if (!course) return [];
    let num = 1;
    return course.curriculum.map((sec) => ({
      id: sec.id,
      title: sec.title,
      lessons: sec.lessons.map((les) => ({
        id: les.id,
        number: num++,
        title: les.title,
        type: les.type ?? "video",
        duration: les.duration,
        completed: Boolean(completedOverrides[les.id]),
        overview:
          course.aboutDescription ||
          course.shortDescription ||
          "Complete this lesson and mark it complete when finished.",
        ...(les.content ? { content: les.content } : {}),
        resources: [],
      })),
    }));
  }, [course, completedOverrides]);

  const allLessons: LearningLessonItem[] = useMemo(
    () => modules.flatMap((mod) => mod.lessons),
    [modules]
  );

  const activeLesson =
    allLessons.find((l) => l.id === selectedLessonId) ?? allLessons[0];
  const activeIndex = allLessons.findIndex((l) => l.id === activeLesson?.id);

  useEffect(() => {
    if (!activeLesson?.id || modules.length === 0) return;
    const ownerMod = modules.find((m) =>
      m.lessons.some((l) => l.id === activeLesson.id)
    );
    if (ownerMod) {
      setExpandedModuleIds((prev) =>
        prev.includes(ownerMod.id) ? prev : [...prev, ownerMod.id]
      );
    }
  }, [activeLesson?.id, modules]);

  const { data: playbackData } = useQuery({
    queryKey: ["lesson", "playback", activeLesson?.id],
    queryFn: () => uploadService.getLessonPlaybackUrl(activeLesson?.id ?? ""),
    enabled: Boolean(activeLesson?.id) && activeLesson?.type !== "quiz",
    retry: false,
  });
  const signedVideoUrl = playbackData?.signedUrl ?? null;

  const completedCount = allLessons.filter((l) => l.completed).length;
  const progressPercent =
    allLessons.length > 0
      ? Math.round((completedCount / allLessons.length) * 100)
      : 0;

  const toggleModule = (moduleId: string) => {
    setExpandedModuleIds((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const handleToggleComplete = async () => {
    if (!activeLesson || !course) {
      return;
    }
    const nextCompleted = !activeLesson.completed;
    setCompletedOverrides((prev) => ({
      ...prev,
      [activeLesson.id]: nextCompleted,
    }));

    try {
      const res = await courseService.updateLessonProgress({
        courseId: course.id,
        lessonId: activeLesson.id,
        completed: nextCompleted,
      });
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["student-enrolled-courses"],
        }),
        queryClient.invalidateQueries({ queryKey: ["student-certificates"] }),
        queryClient.invalidateQueries({ queryKey: ["learn-progress", course.id] }),
      ]);
      if (res.certificateId) {
        toast.success(
          "Course completed! Your certificate has been automatically issued."
        );
        return;
      }
    } catch {
      setCompletedOverrides((prev) => ({
        ...prev,
        [activeLesson.id]: !nextCompleted,
      }));
      toast.error("Unable to update lesson progress. Ensure you are enrolled.");
      return;
    }

    toast.success(
      nextCompleted ? "Lesson marked as complete!" : "Lesson marked as incomplete."
    );
  };

  const handlePrevLesson = () => {
    if (activeIndex > 0) {
      setSelectedLessonId(allLessons[activeIndex - 1].id);
      setIsPlaying(false);
    }
  };

  const handleNextLesson = () => {
    if (activeIndex < allLessons.length - 1) {
      setSelectedLessonId(allLessons[activeIndex + 1].id);
      setIsPlaying(false);
    }
  };

  if (courseQuery.isLoading) {
    return <LoadingState message="Loading learning workspace..." />;
  }

  if (courseQuery.isError || !course) {
    return (
      <ErrorState
        description="Unable to load this course. Ensure you are enrolled."
        onRetry={() => courseQuery.refetch()}
      />
    );
  }

  const currentNote = activeLesson ? notesByLesson[activeLesson.id] ?? "" : "";

  return (
    <div className="w-full space-y-5">
      {/* Top Back Link */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/student/courses"
          className="inline-flex items-center gap-1.5 border border-border bg-white px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to My Courses</span>
        </Link>

        {progressPercent >= 100 && allLessons.length > 0 && (
          <Link
            to="/student/certificates"
            className="inline-flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
          >
            <Award className="size-4" />
            <span>Course Completed! View Certificate</span>
          </Link>
        )}
      </div>

      {/* Course Header Progress Bar */}
      <section className="flex flex-col justify-between gap-4 border border-border bg-white p-4 sm:p-5 lg:flex-row lg:items-center">
        <div className="flex items-start gap-4">
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="hidden size-16 shrink-0 border border-border object-cover sm:block"
          />
          <div className="space-y-1.5">
            <span className="inline-block bg-primary-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
              {progressPercent >= 100 ? "Completed" : course.level}
            </span>
            <h1 className="text-lg font-semibold tracking-tight text-foreground sm:text-2xl">
              {course.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <img
                  src={course.instructor.avatarUrl}
                  alt={course.instructor.name}
                  className="size-5 rounded-full bg-secondary object-cover"
                />
                <span>{course.instructor.name}</span>
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="size-3.5 text-primary" />
                {completedCount} / {allLessons.length} Lessons
              </span>
            </div>
          </div>
        </div>

        <div className="w-full shrink-0 border-t border-border/70 pt-3 lg:w-64 lg:border-t-0 lg:border-l lg:pl-5 lg:pt-0">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-semibold text-muted-foreground">
              Overall Progress
            </span>
            <span className="text-xl font-semibold text-foreground">
              {progressPercent}%
            </span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden bg-muted">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock className="size-3" />
            <span>Estimated Time: {course.durationLabel}</span>
          </p>
        </div>
      </section>

      {/* Main Player + Course Content Split */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Video Player, Lesson Tabs & Controls */}
        <div className="space-y-4 lg:col-span-8">
          {/* Main Lesson Stage: adapts to Video, Article/Document, or Quiz */}
          {activeLesson?.type === "quiz" ? (
            <div className="border border-border bg-white p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-2 border-b border-border pb-3">
                <HelpCircle className="size-5 text-primary" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                    Lesson {activeLesson.number} · Assessment Quiz
                  </p>
                  <h2 className="text-base font-semibold text-foreground sm:text-lg">
                    {activeLesson.title}
                  </h2>
                </div>
              </div>
              <LessonQuizPanel
                key={activeLesson.id}
                lessonId={activeLesson.id}
                onPassed={(certificateId) => {
                  setCompletedOverrides((prev) => ({
                    ...prev,
                    [activeLesson.id]: true,
                  }));
                  if (certificateId) {
                    toast.success(
                      "Course completed! Your certificate is ready in My Certificates."
                    );
                  }
                }}
              />
            </div>
          ) : activeLesson?.type === "article" ? (
            <div className="border border-border bg-white p-5 sm:p-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                <div className="flex items-center gap-2.5">
                  <FileText className="size-5 text-primary" />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                      Lesson {activeLesson.number} · Reading &amp; Document
                    </p>
                    <h2 className="text-base font-semibold text-foreground sm:text-lg">
                      {activeLesson.title}
                    </h2>
                  </div>
                </div>
                {signedVideoUrl && (
                  <a
                    href={signedVideoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 border border-primary bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                  >
                    <Download className="size-3.5" />
                    <span>Open Attached File</span>
                  </a>
                )}
              </div>

              <div className="prose prose-sm max-w-none whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                {activeLesson.content ||
                  activeLesson.overview ||
                  "Read through this lesson material and mark it complete when finished."}
              </div>
            </div>
          ) : (
          <div className="overflow-hidden border border-border bg-slate-950 text-white">
            {signedVideoUrl ? (
              (() => {
                const embedUrl = getEmbedVideoUrl(signedVideoUrl);
                if (embedUrl) {
                  return (
                    <iframe
                      key={embedUrl}
                      src={embedUrl}
                      title={activeLesson?.title ?? "Lesson Video"}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="aspect-video w-full border-0 bg-black"
                    />
                  );
                }
                return (
                  <video
                    key={signedVideoUrl}
                    src={signedVideoUrl}
                    controls
                    controlsList="nodownload"
                    onEnded={() => {
                      if (activeLesson && !activeLesson.completed) {
                        void handleToggleComplete();
                      }
                    }}
                    className="aspect-video w-full bg-black"
                  />
                );
              })()
            ) : (
              <>
                <div className="relative flex aspect-video flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-[#0f172a] to-indigo-950 p-6 text-center">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((prev) => !prev)}
                    aria-label={
                      isPlaying ? "Pause lesson video" : "Play lesson video"
                    }
                    className="flex size-14 items-center justify-center rounded-full bg-primary/90 text-white shadow-lg ring-4 ring-white/15 transition-transform hover:scale-105"
                  >
                    {isPlaying ? (
                      <Pause className="size-6 fill-current" />
                    ) : (
                      <Play className="ml-0.5 size-6 fill-current" />
                    )}
                  </button>
                  <p className="mt-3 text-sm font-semibold text-white sm:text-base">
                    Lesson {activeLesson?.number}: {activeLesson?.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-300">
                    {isPlaying
                      ? "Playing protected lesson stream..."
                      : "Protected ImageKit video player ready"}
                  </p>
                </div>

                {/* Player Control Bar */}
                <div className="space-y-2 border-t border-white/10 bg-slate-950 px-3 py-2.5 sm:px-4">
                  <div className="h-1.5 w-full overflow-hidden bg-white/15">
                    <div className="h-full w-1/3 bg-primary" />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setIsPlaying((prev) => !prev)}
                        aria-label={isPlaying ? "Pause" : "Play"}
                        className="hover:text-indigo-300"
                      >
                        {isPlaying ? (
                          <Pause className="size-4" />
                        ) : (
                          <Play className="size-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsMuted((prev) => !prev)}
                        aria-label={isMuted ? "Unmute" : "Mute"}
                        className="hover:text-indigo-300"
                      >
                        {isMuted ? (
                          <VolumeX className="size-4" />
                        ) : (
                          <Volume2 className="size-4" />
                        )}
                      </button>
                      <span className="font-mono text-[11px] text-slate-300">
                        04:12 / {activeLesson?.duration}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toast.info("Fullscreen mode toggled.")}
                      aria-label="Fullscreen"
                      className="hover:text-indigo-300"
                    >
                      <Maximize2 className="size-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
          )}

          {/* Lesson Tabs: Overview / Notes / Resources */}
          <div className="border border-border bg-white">
            <div
              role="tablist"
              aria-label="Lesson details"
              className="flex border-b border-border bg-surface-subtle/60"
            >
              {(
                [
                  { id: "overview", label: "Lesson Overview", icon: FileText },
                  { id: "quiz", label: "Quiz", icon: HelpCircle },
                  { id: "notes", label: "Notes", icon: StickyNote },
                  { id: "resources", label: "Resources", icon: Download },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "inline-flex flex-1 items-center justify-center gap-2 px-3 py-3 text-xs font-bold transition-colors sm:flex-initial sm:px-5",
                      isActive
                        ? "border-b-2 border-primary bg-white text-primary"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="size-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-5">
              {activeTab === "overview" && (
                <div className="space-y-2">
                  <h2 className="text-base font-semibold text-foreground">
                    About This Lesson
                  </h2>
                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {activeLesson?.overview}
                  </p>
                </div>
              )}

              {activeTab === "quiz" && activeLesson && (
                <LessonQuizPanel
                  key={activeLesson.id}
                  lessonId={activeLesson.id}
                  onPassed={(certificateId) => {
                    setCompletedOverrides((prev) => ({
                      ...prev,
                      [activeLesson.id]: true,
                    }));
                    if (certificateId) {
                      toast.success(
                        "Course completed! Your certificate is ready in My Certificates."
                      );
                    }
                  }}
                />
              )}

              {activeTab === "notes" && activeLesson && (
                <div className="space-y-3">
                  <label
                    htmlFor="lesson-notes-input"
                    className="block text-xs font-bold text-foreground"
                  >
                    Personal Notes for Lesson {activeLesson.number}
                  </label>
                  <textarea
                    id="lesson-notes-input"
                    rows={4}
                    value={currentNote}
                    onChange={(e) =>
                      setNotesByLesson((prev) => ({
                        ...prev,
                        [activeLesson.id]: e.target.value,
                      }))
                    }
                    placeholder="Write key takeaways or timestamps here..."
                    className="w-full border border-input bg-surface-subtle p-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none"
                  />
                  <Button
                    type="button"
                    onClick={() => {
                      try {
                        localStorage.setItem(
                          `lms_notes_${course.id}`,
                          JSON.stringify(notesByLesson)
                        );
                      } catch {
                        // Ignore storage write errors
                      }
                      toast.success("Lesson note saved.");
                    }}
                    className="h-9 rounded-none bg-primary px-4 text-xs font-semibold text-primary-foreground"
                  >
                    Save Note
                  </Button>
                </div>
              )}

              {activeTab === "resources" && (
                <div>
                  {activeLesson && activeLesson.resources.length > 0 ? (
                    <ul className="divide-y divide-border/70">
                      {activeLesson.resources.map((res) => (
                        <li
                          key={res.id}
                          className="flex items-center justify-between gap-3 py-2.5 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-foreground">
                              {res.label}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {res.size}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                              toast.success(`Downloading ${res.label}...`)
                            }
                            className="h-8 rounded-none px-3 text-xs font-semibold"
                          >
                            <Download className="size-3.5" />
                            <span>Download</span>
                          </Button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No downloadable resources for this lesson.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Lesson Navigation Controls */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              disabled={activeIndex <= 0}
              onClick={handlePrevLesson}
              className="h-10 rounded-none px-4 text-xs font-semibold"
            >
              <ArrowLeft className="size-3.5" />
              <span>Previous Lesson</span>
            </Button>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Button
                type="button"
                onClick={handleToggleComplete}
                className={cn(
                  "h-10 rounded-none px-5 text-xs font-semibold",
                  activeLesson?.completed
                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                    : "bg-primary text-primary-foreground hover:bg-primary-hover"
                )}
              >
                <Check className="size-3.5" />
                <span>
                  {activeLesson?.completed
                    ? "Completed"
                    : "Mark as Complete"}
                </span>
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={activeIndex >= allLessons.length - 1}
                onClick={handleNextLesson}
                className="h-10 rounded-none px-4 text-xs font-semibold"
              >
                <span>Next Lesson</span>
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Right: Course Content Sidebar */}
        <aside className="lg:col-span-4">
          <div className="border border-border bg-white">
            <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground">
                <ListChecks className="size-4 text-primary" />
                <span>Course Content</span>
              </span>
              <span className="text-xs font-bold text-muted-foreground">
                {completedCount} / {allLessons.length}
              </span>
            </div>

            <div className="divide-y divide-border">
              {modules.map((mod) => {
                const isOpen = expandedModuleIds.includes(mod.id);
                return (
                  <div key={mod.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleModule(mod.id)}
                      className="flex w-full items-center justify-between gap-2 bg-surface-subtle/60 px-4 py-3 text-left text-xs font-bold text-foreground hover:bg-muted"
                    >
                      <span className="truncate">{mod.title}</span>
                      {isOpen ? (
                        <ChevronUp className="size-4 shrink-0" />
                      ) : (
                        <ChevronDown className="size-4 shrink-0" />
                      )}
                    </button>

                    {isOpen && (
                      <ul className="divide-y divide-border/60">
                        {mod.lessons.map((lesson) => {
                          const isCurrent = lesson.id === activeLesson?.id;
                          return (
                            <li key={lesson.id}>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedLessonId(lesson.id);
                                  setIsPlaying(false);
                                }}
                                className={cn(
                                  "flex w-full items-center justify-between gap-2.5 px-4 py-2.5 text-left text-xs transition-colors",
                                  isCurrent
                                    ? "bg-primary-soft font-bold text-primary"
                                    : "text-foreground hover:bg-muted/50"
                                )}
                              >
                                <span className="flex min-w-0 items-center gap-2.5">
                                  <span
                                    className={cn(
                                      "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                                      isCurrent
                                        ? "bg-primary text-white"
                                        : "bg-muted text-muted-foreground"
                                    )}
                                  >
                                    {lesson.number}
                                  </span>
                                  <span className="truncate">
                                    {lesson.title}
                                  </span>
                                </span>

                                <span className="flex shrink-0 items-center gap-1.5">
                                  {lesson.type === "quiz" ? (
                                    <HelpCircle className="size-3.5 text-muted-foreground" />
                                  ) : lesson.type === "article" ? (
                                    <FileText className="size-3.5 text-muted-foreground" />
                                  ) : (
                                    <Video className="size-3.5 text-muted-foreground" />
                                  )}
                                  {lesson.completed ? (
                                    <CheckCircle2 className="size-4 text-emerald-600" />
                                  ) : (
                                    <span className="text-[11px] text-muted-foreground">
                                      {lesson.duration}
                                    </span>
                                  )}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
