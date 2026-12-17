import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  BarChart2,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit3,
  FileText,
  FolderOpen,
  HelpCircle,
  Info,
  PlayCircle,
  Plus,
  Send,
  Trash2,
  Users,
  Video,
  Zap,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { courseService } from "@/services/course.service";

export function CurriculumPage() {
  const { slug } = useParams<{ slug: string }>();
  const queryClient = useQueryClient();
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editingSectionTitle, setEditingSectionTitle] = useState("");

  const courseQuery = useQuery({
    queryKey: ["educator-course", slug],
    queryFn: () => courseService.getCourseBySlug(slug ?? ""),
    enabled: Boolean(slug),
  });

  const educatorCoursesQuery = useQuery({
    queryKey: ["educator-my-courses"],
    queryFn: () => courseService.getEducatorCourses(),
  });

  const createSectionMutation = useMutation({
    mutationFn: (payload: { courseId: string; title: string; order?: number }) =>
      courseService.createSection(payload),
    onSuccess: async (created) => {
      setNewSectionTitle("");
      setExpandedIds((prev) => [...prev, created._id]);
      await queryClient.invalidateQueries({
        queryKey: ["educator-course", slug],
      });
      toast.success(`Section "${created.title}" added!`);
    },
    onError: () => {
      toast.error("Unable to create section. Please try again.");
    },
  });

  const updateSectionMutation = useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      courseService.updateSection(id, { title }),
    onSuccess: async () => {
      setEditingSectionId(null);
      setEditingSectionTitle("");
      await queryClient.invalidateQueries({
        queryKey: ["educator-course", slug],
      });
      toast.success("Module title updated!");
    },
    onError: () => {
      toast.error("Unable to rename module.");
    },
  });

  const deleteSectionMutation = useMutation({
    mutationFn: (id: string) => courseService.deleteSection(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["educator-course", slug] }),
        queryClient.invalidateQueries({ queryKey: ["educator-my-courses"] }),
      ]);
      toast.success("Module removed.");
    },
    onError: () => {
      toast.error("Unable to delete module.");
    },
  });

  const submitReviewMutation = useMutation({
    mutationFn: (courseId: string) =>
      courseService.submitCourseForReview(courseId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["educator-my-courses"] }),
        queryClient.invalidateQueries({ queryKey: ["educator-course", slug] }),
        queryClient.invalidateQueries({ queryKey: ["admin-courses"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-approvals"] }),
      ]);
      toast.success("Course submitted for Admin approval!");
    },
    onError: () => {
      toast.error("Unable to submit course for review.");
    },
  });

  if (courseQuery.isLoading) {
    return <LoadingState message="Loading course curriculum..." />;
  }

  const course = courseQuery.data;
  if (courseQuery.isError || !course) {
    return (
      <ErrorState
        description="Unable to load this course curriculum."
        onRetry={() => courseQuery.refetch()}
      />
    );
  }

  const educatorCourseDoc = educatorCoursesQuery.data?.find(
    (c) => c.slug === course.slug || c._id === course.id
  );
  const rawStatus = educatorCourseDoc?.status ?? "draft";
  const statusLabel =
    rawStatus === "published"
      ? "Published"
      : rawStatus === "pending"
        ? "Pending Review"
        : rawStatus === "rejected"
          ? "Rejected"
          : "Draft";
  const isPublished = rawStatus === "published";
  const modules = course.curriculum;

  const toggleModule = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddSection = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const title = newSectionTitle.trim();
    if (!title) return;
    createSectionMutation.mutate({
      courseId: course.id,
      title,
      order: modules.length + 1,
    });
  };

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Course Curriculum
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Manage your course lessons, videos, and resources.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Course curriculum illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* Course Summary Card */}
      <section className="flex flex-col justify-between gap-4 border border-border bg-white p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-start gap-4">
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="hidden aspect-[4/3] w-24 shrink-0 object-cover sm:block"
          />
          <div className="space-y-1.5">
            <h2 className="text-lg font-semibold text-foreground sm:text-xl">
              {course.title}
            </h2>
            <p className="max-w-xl text-xs text-muted-foreground">
              {course.aboutDescription || course.shortDescription}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Users className="size-3.5 text-primary" />
                {course.studentsLabel} students
              </span>
              <span className="inline-flex items-center gap-1">
                <PlayCircle className="size-3.5 text-primary" />
                {course.lessonsCount} lessons
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5 text-primary" />
                {course.durationLabel}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase",
                  isPublished
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-700"
                )}
              >
                <span className="size-1.5 rounded-full bg-current" />
                {statusLabel}
              </span>
            </div>
          </div>
        </div>

        <Button
          variant="outline"
          render={<Link to="/educator/courses" />}
          className="h-9 shrink-0 rounded-none px-4 text-xs font-semibold"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Courses</span>
        </Button>
      </section>

      {/* Main Split: Curriculum Overview + Actions */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Curriculum Overview */}
        <div className="space-y-4 border border-border bg-white p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="size-4 text-primary" />
              <h2 className="text-base font-semibold text-foreground">
                Curriculum Overview
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 bg-surface-subtle px-2.5 py-1 text-xs font-semibold text-muted-foreground">
              <Clock className="size-3.5 text-primary" />
              {course.lessonsCount} Lessons · {course.durationLabel}
            </span>
          </div>

          <form
            onSubmit={handleAddSection}
            className="flex flex-col gap-2 border border-border bg-surface-subtle/50 p-3 sm:flex-row"
          >
            <input
              type="text"
              value={newSectionTitle}
              onChange={(e) => setNewSectionTitle(e.target.value)}
              placeholder="New section title (e.g. Module 1: Foundations)"
              className="h-9 flex-1 border border-input bg-white px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
            <Button
              type="submit"
              disabled={
                createSectionMutation.isPending || !newSectionTitle.trim()
              }
              className="h-9 rounded-none bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              <Plus className="size-3.5" />
              <span>
                {createSectionMutation.isPending ? "Adding..." : "Add Section"}
              </span>
            </Button>
          </form>

          {modules.length === 0 ? (
            <EmptyState
              title="No sections yet"
              description="Create your first section above, then click Add New Lesson to upload videos or quizzes."
            />
          ) : (
            <div className="space-y-3">
              {modules.map((mod, idx) => {
                const isOpen = expandedIds.includes(mod.id);
                const isEditing = editingSectionId === mod.id;
                return (
                  <div key={mod.id} className="border border-border">
                    <div className="flex w-full items-center justify-between gap-2 bg-surface-lavender/50 px-4 py-3">
                      {isEditing ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (editingSectionTitle.trim()) {
                              updateSectionMutation.mutate({
                                id: mod.id,
                                title: editingSectionTitle.trim(),
                              });
                            }
                          }}
                          className="flex flex-1 items-center gap-2"
                        >
                          <input
                            type="text"
                            value={editingSectionTitle}
                            onChange={(e) =>
                              setEditingSectionTitle(e.target.value)
                            }
                            className="h-8 flex-1 border border-input bg-white px-2.5 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
                          />
                          <Button
                            type="submit"
                            size="sm"
                            disabled={updateSectionMutation.isPending}
                            className="h-8 rounded-none bg-primary px-3 text-xs font-semibold text-primary-foreground"
                          >
                            Save
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingSectionId(null)}
                            className="h-8 rounded-none px-3 text-xs font-semibold"
                          >
                            Cancel
                          </Button>
                        </form>
                      ) : (
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => toggleModule(mod.id)}
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                        >
                          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">
                            {idx + 1}
                          </span>
                          <span className="truncate text-sm font-semibold text-foreground">
                            {mod.title}
                          </span>
                        </button>
                      )}

                      <div className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                        <span className="mr-1 hidden sm:inline">
                          {mod.lessons.length} Lessons
                        </span>
                        <button
                          type="button"
                          aria-label={`Rename ${mod.title}`}
                          onClick={() => {
                            setEditingSectionId(mod.id);
                            setEditingSectionTitle(mod.title);
                          }}
                          className="inline-flex size-7 items-center justify-center text-muted-foreground hover:bg-white hover:text-primary"
                        >
                          <Edit3 className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${mod.title}`}
                          onClick={() => deleteSectionMutation.mutate(mod.id)}
                          className="inline-flex size-7 items-center justify-center text-muted-foreground hover:bg-white hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={isOpen ? "Collapse module" : "Expand module"}
                          onClick={() => toggleModule(mod.id)}
                          className="inline-flex size-7 items-center justify-center text-muted-foreground hover:bg-white hover:text-foreground"
                        >
                          {isOpen ? (
                            <ChevronUp className="size-4" />
                          ) : (
                            <ChevronDown className="size-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <ul className="divide-y divide-border/70 bg-white">
                        {mod.lessons.map((lesson, lessonIdx) => {
                          const lessonType = lesson.type ?? "video";
                          const TypeIcon =
                            lessonType === "quiz"
                              ? HelpCircle
                              : lessonType === "article"
                                ? FileText
                                : Video;
                          const typeLabel =
                            lessonType === "quiz"
                              ? "Quiz"
                              : lessonType === "article"
                                ? "Document"
                                : "Video";
                          return (
                            <li
                              key={lesson.id}
                              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <PlayCircle className="size-4 shrink-0 text-primary" />
                                <span className="font-bold text-muted-foreground">
                                  {idx + 1}.{lessonIdx + 1}
                                </span>
                                <span className="truncate font-semibold text-foreground">
                                  {lesson.title}
                                </span>
                              </div>

                              <div className="flex items-center gap-3">
                                <span className="inline-flex items-center gap-1 text-muted-foreground">
                                  <Clock className="size-3" />
                                  {lesson.duration}
                                </span>
                                <span className="inline-flex items-center gap-1 text-muted-foreground">
                                  <TypeIcon className="size-3 text-primary" />
                                  {typeLabel}
                                </span>
                              <Button
                                variant="outline"
                                render={
                                  <Link
                                    to={`/educator/courses/${course.slug}/lessons`}
                                  />
                                }
                                className="h-7 rounded-none px-2.5 text-[11px] font-semibold"
                              >
                                Edit
                              </Button>
                            </div>
                          </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <Button
            render={<Link to={`/educator/courses/${course.slug}/lessons`} />}
            className="h-10 rounded-none bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <Plus className="size-4" />
            <span>Add New Lesson</span>
          </Button>
        </div>

        {/* Right Sidebar: Course Progress & Course Actions */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="border border-border bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
              <BarChart2 className="size-4 text-primary" />
              <span>Course Progress</span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-full border-4 border-primary/20 text-sm font-semibold text-foreground">
                {course.lessonsCount > 0
                  ? Math.round(
                      (modules.reduce((acc, m) => acc + m.lessons.length, 0) /
                        course.lessonsCount) *
                        100
                    )
                  : 0}
                %
              </div>
              <div className="text-xs">
                <p className="font-semibold text-foreground">
                  {modules.reduce((acc, m) => acc + m.lessons.length, 0)} /{" "}
                  {course.lessonsCount} Lessons
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  {course.durationLabel} total length
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 border border-primary/15 bg-primary-soft/50 p-3 text-[11px] text-muted-foreground">
              <Info className="mt-0.5 size-3.5 shrink-0 text-primary" />
              <span>
                {isPublished
                  ? "Your course is approved and available to students."
                  : rawStatus === "pending"
                    ? "Your course is pending Admin review."
                    : "Your course is currently in Draft mode."}
              </span>
            </div>
          </div>

          <div className="border border-border bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
              <Zap className="size-4 text-primary" />
              <span>Course Actions</span>
            </div>

            <div className="space-y-2 text-xs font-semibold">
              <Link
                to={`/educator/courses/${course.slug}/edit`}
                className="flex items-center gap-2.5 px-2.5 py-2 text-foreground hover:bg-muted"
              >
                <Edit3 className="size-4 text-primary" />
                <span>Edit Course</span>
              </Link>
              <Link
                to={`/educator/courses/${course.slug}/lessons`}
                className="flex items-center gap-2.5 px-2.5 py-2 text-foreground hover:bg-muted"
              >
                <FolderOpen className="size-4 text-primary" />
                <span>Manage Resources</span>
              </Link>
              <Link
                to="/educator/students"
                className="flex items-center gap-2.5 px-2.5 py-2 text-foreground hover:bg-muted"
              >
                <Users className="size-4 text-primary" />
                <span>View Students</span>
              </Link>
              <Link
                to="/educator/analytics"
                className="flex items-center gap-2.5 px-2.5 py-2 text-foreground hover:bg-muted"
              >
                <BarChart2 className="size-4 text-primary" />
                <span>View Analytics</span>
              </Link>
            </div>

            <div className="mt-4 space-y-2 border-t border-border/70 pt-4">
              {rawStatus === "draft" && (
                <Button
                  type="button"
                  disabled={submitReviewMutation.isPending}
                  onClick={() => submitReviewMutation.mutate(course.id)}
                  className="h-9 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                  <Send className="size-3.5" />
                  <span>
                    {submitReviewMutation.isPending
                      ? "Submitting..."
                      : "Submit for Admin Review"}
                  </span>
                </Button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
