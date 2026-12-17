import { useMemo, useRef, useState, type FormEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  FolderOpen,
  GripVertical,
  HelpCircle,
  Loader2,
  PlayCircle,
  Plus,
  Settings,
  Trash2,
  UploadCloud,
  Users,
  Video,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  educatorLessonSchema,
  type EducatorLessonFormValues,
} from "@/schemas/course.schema";
import { getApiErrorMessage } from "@/services/api/axios";
import { courseService } from "@/services/course.service";
import { uploadService } from "@/services/upload.service";

type ManageTab = "lessons" | "resources" | "settings";

export function CreateLessonPage() {
  const { slug } = useParams<{ slug: string }>();
  const queryClient = useQueryClient();

  const courseQuery = useQuery({
    queryKey: ["educator-course", slug],
    queryFn: () => courseService.getCourseBySlug(slug ?? ""),
    enabled: Boolean(slug),
  });

  const [selectedSectionId, setSelectedSectionId] = useState<string>("");
  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
  const [editingModuleTitle, setEditingModuleTitle] = useState("");
  const [activeTab, setActiveTab] = useState<ManageTab>("lessons");
  const [sortBy, setSortBy] = useState<"order" | "title">("order");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [videoSource, setVideoSource] = useState<"upload" | "url">("upload");
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("15");
  const [isPreview, setIsPreview] = useState(false);
  const [articleContent, setArticleContent] = useState("");
  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceUrlInput, setResourceUrlInput] = useState("");
  const [resourceNotes, setResourceNotes] = useState("");
  const [isUploadingResource, setIsUploadingResource] = useState(false);
  const resourceFileInputRef = useRef<HTMLInputElement>(null);
  const [settingsPrice, setSettingsPrice] = useState<string>("");
  const [settingsLevel, setSettingsLevel] = useState<
    "Beginner" | "Intermediate" | "Advanced" | ""
  >("");
  const [settingsLanguage, setSettingsLanguage] = useState<string>("");
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [uploadedMedia, setUploadedMedia] = useState<{
    fileId: string;
    url: string;
    name: string;
  } | null>(null);
  const [quizQuestions, setQuizQuestions] = useState([
    { prompt: "", options: ["", ""], correctIndex: 0, explanation: "" },
  ]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EducatorLessonFormValues>({
    resolver: zodResolver(educatorLessonSchema),
    defaultValues: {
      title: "",
      type: "Video",
      description: "",
    },
  });

  const selectedType = watch("type");
  const course = courseQuery.data;

  const lessons = useMemo(() => {
    if (!course) return [];
    let counter = 1;
    return course.curriculum.flatMap((section) =>
      section.lessons.map((lesson) => ({
        id: lesson.id,
        sectionId: section.id,
        order: counter++,
        title: lesson.title,
        duration: lesson.duration,
        type: (lesson.type === "quiz"
          ? "Quiz"
          : lesson.type === "article"
            ? "Document"
            : "Video") as "Video" | "Document" | "Quiz",
        status: "Published" as const,
        thumbnailUrl: course.thumbnailUrl,
      }))
    );
  }, [course]);

  const handleAddModule = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!course) return;
    const title = newModuleTitle.trim();
    if (!title) return;
    try {
      const created = await courseService.createSection({
        courseId: course.id,
        title,
        order: course.curriculum.length + 1,
      });
      setNewModuleTitle("");
      setSelectedSectionId(created._id);
      await queryClient.invalidateQueries({ queryKey: ["educator-course", slug] });
      toast.success(`Module "${created.title}" added!`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to add module."));
    }
  };

  const handleRenameModule = async (id: string) => {
    const title = editingModuleTitle.trim();
    if (!title) return;
    try {
      await courseService.updateSection(id, { title });
      setEditingModuleId(null);
      setEditingModuleTitle("");
      await queryClient.invalidateQueries({ queryKey: ["educator-course", slug] });
      toast.success("Module renamed!");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to rename module."));
    }
  };

  const handleDeleteModule = async (id: string, title: string) => {
    try {
      await courseService.deleteSection(id);
      if (selectedSectionId === id) {
        setSelectedSectionId("");
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["educator-course", slug] }),
        queryClient.invalidateQueries({ queryKey: ["educator-my-courses"] }),
      ]);
      toast.success(`Module "${title}" deleted.`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to delete module."));
    }
  };

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setIsUploading(true);
    try {
      const folder = selectedType === "Video" ? "videos" : "resources";
      const uploaded = await uploadService.uploadFile(file, folder);
      setUploadedMedia({
        fileId: uploaded.fileId,
        url: uploaded.url,
        name: uploaded.name,
      });
      toast.success(`Uploaded "${uploaded.name}" to ImageKit.`);
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          "Could not upload file. Ensure you are signed in as an educator."
        )
      );
    } finally {
      setIsUploading(false);
    }
  };

  const onAddLesson = async (values: EducatorLessonFormValues) => {
    if (!course) return;
    try {
      let targetSectionId =
        selectedSectionId || course.curriculum[0]?.id || "";
      if (!targetSectionId) {
        const createdSection = await courseService.createSection({
          courseId: course.id,
          title: "Module 1: Getting Started",
          order: 1,
        });
        targetSectionId = createdSection._id;
      }

      const lessonType =
        values.type === "Quiz"
          ? "quiz"
          : values.type === "Document"
            ? "article"
            : "video";

      const trimmedUrl = videoUrlInput.trim();
      const parsedMinutes = Math.max(0, Number(durationMinutes) || 0);
      const durationSeconds =
        parsedMinutes > 0
          ? Math.round(parsedMinutes * 60)
          : values.type === "Quiz"
            ? 600
            : 900;

      const resolvedVideoUrl =
        values.type === "Video" && videoSource === "url"
          ? trimmedUrl || undefined
          : uploadedMedia?.url;

      const createdLesson = await courseService.createLesson({
        courseId: course.id,
        sectionId: targetSectionId,
        title: values.title,
        type: lessonType,
        description: values.description || undefined,
        ...(values.type === "Document" && articleContent.trim()
          ? { content: articleContent.trim() }
          : {}),
        durationSeconds,
        isPreview,
        ...(resolvedVideoUrl ? { videoUrl: resolvedVideoUrl } : {}),
        ...(videoSource === "upload" && uploadedMedia?.fileId
          ? { videoFileId: uploadedMedia.fileId }
          : {}),
      });

      const validQuestions = quizQuestions
        .map((q) => ({
          prompt: q.prompt.trim(),
          options: q.options.map((opt) => opt.trim()).filter(Boolean),
          correctIndex: q.correctIndex,
          explanation: q.explanation.trim(),
        }))
        .filter((q) => q.prompt.length >= 3 && q.options.length >= 2);

      if (values.type === "Quiz" && validQuestions.length > 0) {
        await courseService.upsertLessonQuiz(createdLesson._id, {
          passingScorePercent: 70,
          questions: validQuestions.map((q) => ({
            prompt: q.prompt,
            options: q.options,
            correctOptionIndex: Math.min(q.correctIndex, q.options.length - 1),
            ...(q.explanation ? { explanation: q.explanation } : {}),
          })),
        });
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["educator-course", slug] }),
        queryClient.invalidateQueries({ queryKey: ["educator-my-courses"] }),
      ]);

      toast.success(`Added lesson "${values.title}"!`);
      setUploadedMedia(null);
      setVideoUrlInput("");
      setArticleContent("");
      setIsPreview(false);
      setDurationMinutes("15");
      setQuizQuestions([
        { prompt: "", options: ["", ""], correctIndex: 0, explanation: "" },
      ]);
      reset({ title: "", type: values.type, description: "" });
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Unable to add lesson. Please try again.")
      );
    }
  };

  const handleDeleteLesson = async (id: string, title: string) => {
    try {
      await courseService.deleteLesson(id);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["educator-course", slug] }),
        queryClient.invalidateQueries({ queryKey: ["educator-my-courses"] }),
      ]);
      toast.success(`Removed "${title}".`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, `Could not remove "${title}".`));
    }
  };

  const handleAddResource = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!course) return;
    const title = resourceTitle.trim();
    if (!title) {
      toast.error("Please enter a resource title.");
      return;
    }
    try {
      let targetSectionId =
        selectedSectionId || course.curriculum[0]?.id || "";
      if (!targetSectionId) {
        const createdSection = await courseService.createSection({
          courseId: course.id,
          title: "Module 1: Course Resources",
          order: 1,
        });
        targetSectionId = createdSection._id;
      }
      await courseService.createLesson({
        courseId: course.id,
        sectionId: targetSectionId,
        title,
        type: "article",
        durationSeconds: 300,
        ...(resourceUrlInput.trim() ? { videoUrl: resourceUrlInput.trim() } : {}),
        ...(resourceNotes.trim() ? { content: resourceNotes.trim() } : {}),
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["educator-course", slug] }),
        queryClient.invalidateQueries({ queryKey: ["educator-my-courses"] }),
      ]);
      setResourceTitle("");
      setResourceUrlInput("");
      setResourceNotes("");
      toast.success(`Resource "${title}" added to course!`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to add resource."));
    }
  };

  const handleSaveCourseSettings = async (submitForReview: boolean) => {
    if (!course) return;
    setIsSavingSettings(true);
    try {
      const priceVal =
        settingsPrice !== "" ? Math.max(0, Number(settingsPrice) || 0) : course.price;
      const levelVal = settingsLevel || course.level;
      const langVal = settingsLanguage || course.language || "English";

      await courseService.updateCourse(course.id, {
        price: priceVal,
        level: levelVal,
        language: langVal,
      });
      if (submitForReview) {
        await courseService.submitCourseForReview(course.id);
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["educator-course", slug] }),
        queryClient.invalidateQueries({ queryKey: ["educator-my-courses"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-courses"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-approvals"] }),
      ]);
      toast.success(
        submitForReview
          ? "Course settings saved & submitted for Admin review!"
          : "Course settings updated!"
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to save course settings."));
    } finally {
      setIsSavingSettings(false);
    }
  };

  if (courseQuery.isLoading) {
    return <LoadingState message="Loading course lessons..." />;
  }

  if (courseQuery.isError || !course) {
    return (
      <div className="space-y-4">
        <ErrorState
          title="Course not found"
          description="This course does not exist or has not been created yet. Open a real course from My Courses."
          onRetry={() => courseQuery.refetch()}
        />
        <div className="flex justify-center">
          <Button
            render={<Link to="/educator/courses" />}
            className="h-9 rounded-none bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <ArrowLeft className="size-3.5" />
            <span>Go to My Courses</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Video &amp; Lesson Management
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Add and manage course lessons, videos, and learning resources.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Lesson management illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* Course Header */}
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
                {lessons.length} lessons
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5 text-primary" />
                {course.durationLabel}
              </span>
              <span className="inline-flex items-center gap-1 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                <span className="size-1.5 rounded-full bg-current" />
                {course.level}
              </span>
            </div>
          </div>
        </div>

        <Button
          variant="outline"
          render={<Link to={`/educator/courses/${course.slug}/curriculum`} />}
          className="h-9 shrink-0 rounded-none px-4 text-xs font-semibold"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Curriculum</span>
        </Button>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            {
              id: "lessons",
              label: `Lessons (${lessons.length})`,
              icon: PlayCircle,
            },
            { id: "resources", label: "Resources", icon: FolderOpen },
            { id: "settings", label: "Settings", icon: Settings },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 border px-4 py-2 text-xs font-bold transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-white text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Content by Active Tab */}
      {activeTab === "lessons" && (
        <div className="grid gap-5 lg:grid-cols-12">
        <div className="border border-border bg-white p-5 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-foreground">
              Course Lessons
            </h2>

            <div className="flex items-center gap-2">
              {course.curriculum.length > 0 && (
                <select
                  aria-label="Target section"
                  value={selectedSectionId || course.curriculum[0].id}
                  onChange={(e) => setSelectedSectionId(e.target.value)}
                  className="h-9 border border-border bg-surface-subtle px-3 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
                >
                  {course.curriculum.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      Section: {sec.title}
                    </option>
                  ))}
                </select>
              )}
              <select
                aria-label="Sort lessons"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "order" | "title")}
                className="h-9 border border-border bg-surface-subtle px-3 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
              >
                <option value="order">Sort by: Order</option>
                <option value="title">Sort by: Title</option>
              </select>
            </div>
          </div>

          <form
            onSubmit={handleAddModule}
            className="mb-4 flex flex-col gap-2 border border-border bg-surface-subtle/50 p-3 sm:flex-row"
          >
            <input
              type="text"
              value={newModuleTitle}
              onChange={(e) => setNewModuleTitle(e.target.value)}
              placeholder="New module title (e.g. Module 2: Core Concepts)"
              className="h-9 flex-1 border border-input bg-white px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
            <Button
              type="submit"
              disabled={!newModuleTitle.trim()}
              className="h-9 rounded-none bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              <Plus className="size-3.5" />
              <span>Add Module</span>
            </Button>
          </form>

          {course.curriculum.length === 0 ? (
            <p className="border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
              No modules yet. Add a module above or create your first lesson on
              the right (a default module will be created automatically).
            </p>
          ) : (
            <div className="space-y-4">
              {course.curriculum.map((sec, secIdx) => {
                const secLessons = lessons.filter((l) => l.sectionId === sec.id);
                const orderedSecLessons =
                  sortBy === "title"
                    ? [...secLessons].sort((a, b) =>
                        a.title.localeCompare(b.title)
                      )
                    : secLessons;
                const isEditingMod = editingModuleId === sec.id;

                return (
                  <div key={sec.id} className="border border-border">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-surface-lavender/50 px-4 py-2.5">
                      {isEditingMod ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            void handleRenameModule(sec.id);
                          }}
                          className="flex flex-1 items-center gap-2"
                        >
                          <input
                            type="text"
                            value={editingModuleTitle}
                            onChange={(e) =>
                              setEditingModuleTitle(e.target.value)
                            }
                            className="h-8 flex-1 border border-input bg-white px-2.5 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
                          />
                          <Button
                            type="submit"
                            size="sm"
                            className="h-8 rounded-none bg-primary px-3 text-xs font-semibold text-primary-foreground"
                          >
                            Save
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingModuleId(null)}
                            className="h-8 rounded-none px-3 text-xs font-semibold"
                          >
                            Cancel
                          </Button>
                        </form>
                      ) : (
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-white">
                            {secIdx + 1}
                          </span>
                          <span className="truncate text-xs font-bold text-foreground sm:text-sm">
                            {sec.title}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            ({orderedSecLessons.length})
                          </span>
                        </div>
                      )}

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSectionId(sec.id);
                            toast.info(`Adding next lesson to "${sec.title}".`);
                          }}
                          className="border border-border bg-white px-2 py-1 text-[11px] font-semibold text-primary hover:bg-muted"
                        >
                          + Lesson
                        </button>
                        <button
                          type="button"
                          aria-label={`Rename ${sec.title}`}
                          onClick={() => {
                            setEditingModuleId(sec.id);
                            setEditingModuleTitle(sec.title);
                          }}
                          className="inline-flex size-7 items-center justify-center text-muted-foreground hover:bg-white hover:text-primary"
                        >
                          <Edit3 className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${sec.title}`}
                          onClick={() =>
                            void handleDeleteModule(sec.id, sec.title)
                          }
                          className="inline-flex size-7 items-center justify-center text-muted-foreground hover:bg-white hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>

                    {orderedSecLessons.length === 0 ? (
                      <p className="px-4 py-4 text-xs text-muted-foreground">
                        No lessons in this module yet.
                      </p>
                    ) : (
                      <ul className="divide-y divide-border px-4">
                        {orderedSecLessons.map((lesson) => {
                          const TypeIcon =
                            lesson.type === "Quiz"
                              ? HelpCircle
                              : lesson.type === "Document"
                                ? FileText
                                : Video;
                          return (
                            <li
                              key={lesson.id}
                              className="flex flex-wrap items-center justify-between gap-3 py-3"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <GripVertical
                                  className="hidden size-4 shrink-0 text-muted-foreground/60 sm:block"
                                  aria-hidden="true"
                                />
                                <div className="flex size-9 shrink-0 items-center justify-center border border-border bg-surface-subtle text-primary">
                                  <TypeIcon className="size-4" />
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-foreground">
                                    {lesson.order}. {lesson.title}
                                  </p>
                                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                                    {lesson.duration} · {lesson.type}
                                  </p>
                                </div>
                              </div>

                              <div className="flex shrink-0 items-center gap-2">
                                <span className="inline-flex items-center gap-1 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                  <span className="size-1.5 rounded-full bg-current" />
                                  {lesson.type}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleDeleteLesson(
                                      lesson.id,
                                      lesson.title
                                    )
                                  }
                                  aria-label={`Delete ${lesson.title}`}
                                  className="inline-flex size-8 items-center justify-center text-muted-foreground hover:bg-muted hover:text-destructive"
                                >
                                  <Trash2 className="size-4" />
                                </button>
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
        </div>

        {/* Right: Add New Lesson Form */}
        <aside className="lg:col-span-4">
          <form
            onSubmit={handleSubmit(onAddLesson)}
            noValidate
            className="space-y-4 border border-border bg-white p-5"
          >
            <div className="flex items-center gap-2 border-b border-border/70 pb-3">
              <Plus className="size-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">
                Add New Lesson
              </h2>
            </div>

            <div>
              <label
                htmlFor="lesson-title"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Lesson Title *
              </label>
              <input
                id="lesson-title"
                type="text"
                placeholder="Enter lesson title..."
                {...register("title")}
                className="h-10 w-full border border-input bg-surface-subtle px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none"
              />
              {errors.title && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div>
              <p className="mb-1.5 text-xs font-bold text-foreground">
                Lesson Type *
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "Video", icon: Video },
                    { id: "Document", icon: FileText },
                    { id: "Quiz", icon: HelpCircle },
                  ] as const
                ).map((t) => {
                  const Icon = t.icon;
                  const active = selectedType === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        setValue("type", t.id, { shouldValidate: true })
                      }
                      className={cn(
                        "inline-flex h-9 items-center justify-center gap-1 border text-xs font-bold transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-surface-subtle text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Icon className="size-3.5" />
                      <span>{t.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedType === "Quiz" ? (
              <div
                key="quiz-builder"
                className="space-y-3 border border-border bg-slate-50/70 p-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-900">
                    Quiz Builder ({quizQuestions.length}{" "}
                    {quizQuestions.length === 1 ? "Question" : "Questions"})
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setQuizQuestions((prev) => [
                        ...prev,
                        {
                          prompt: "",
                          options: ["", ""],
                          correctIndex: 0,
                          explanation: "",
                        },
                      ])
                    }
                    className="text-[11px] font-semibold text-primary hover:underline"
                  >
                    + Add Question
                  </button>
                </div>

                {quizQuestions.map((question, qIdx) => (
                  <div
                    key={qIdx}
                    className="space-y-2 border border-border/80 bg-white p-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-muted-foreground">
                        Question {qIdx + 1}
                      </span>
                      {quizQuestions.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setQuizQuestions((prev) =>
                              prev.filter((_, index) => index !== qIdx)
                            )
                          }
                          className="text-[11px] font-semibold text-destructive hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      value={question.prompt}
                      onChange={(e) => {
                        const val = e.target.value;
                        setQuizQuestions((prev) =>
                          prev.map((item, idx) =>
                            idx === qIdx ? { ...item, prompt: val } : item
                          )
                        );
                      }}
                      placeholder="Question prompt..."
                      className="h-9 w-full border border-input bg-white px-2.5 text-xs text-slate-900 focus:border-primary focus:outline-none"
                    />

                    {question.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-option-${qIdx}`}
                          checked={question.correctIndex === optIdx}
                          onChange={() =>
                            setQuizQuestions((prev) =>
                              prev.map((item, idx) =>
                                idx === qIdx
                                  ? { ...item, correctIndex: optIdx }
                                  : item
                              )
                            )
                          }
                          aria-label={`Mark option ${optIdx + 1} correct`}
                          className="accent-primary"
                        />
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const val = e.target.value;
                            setQuizQuestions((prev) =>
                              prev.map((item, idx) => {
                                if (idx !== qIdx) return item;
                                const nextOpts = [...item.options];
                                nextOpts[optIdx] = val;
                                return { ...item, options: nextOpts };
                              })
                            );
                          }}
                          placeholder={`Option ${optIdx + 1}`}
                          className="h-8 flex-1 border border-input bg-white px-2.5 text-xs text-slate-900 focus:border-primary focus:outline-none"
                        />
                      </div>
                    ))}

                    {question.options.length < 4 && (
                      <button
                        type="button"
                        onClick={() =>
                          setQuizQuestions((prev) =>
                            prev.map((item, idx) =>
                              idx === qIdx
                                ? { ...item, options: [...item.options, ""] }
                                : item
                            )
                          )
                        }
                        className="text-[11px] font-medium text-primary hover:underline"
                      >
                        + Add option
                      </button>
                    )}

                    <input
                      type="text"
                      value={question.explanation}
                      onChange={(e) => {
                        const val = e.target.value;
                        setQuizQuestions((prev) =>
                          prev.map((item, idx) =>
                            idx === qIdx ? { ...item, explanation: val } : item
                          )
                        );
                      }}
                      placeholder="Optional explanation shown after grading..."
                      className="h-8 w-full border border-input bg-surface-subtle px-2.5 text-[11px] text-slate-700 focus:border-primary focus:bg-white focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div key="media-upload" className="space-y-3">
                {selectedType === "Video" && (
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setVideoSource("upload")}
                      className={cn(
                        "h-8 border text-[11px] font-bold transition-colors",
                        videoSource === "upload"
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-surface-subtle text-muted-foreground hover:text-foreground"
                      )}
                    >
                      Upload Video File
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoSource("url")}
                      className={cn(
                        "h-8 border text-[11px] font-bold transition-colors",
                        videoSource === "url"
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-surface-subtle text-muted-foreground hover:text-foreground"
                      )}
                    >
                      Online Video Link
                    </button>
                  </div>
                )}

                {selectedType === "Video" && videoSource === "url" ? (
                  <div key="video-url-input">
                    <label
                      htmlFor="lesson-video-url"
                      className="mb-1.5 block text-xs font-semibold text-foreground"
                    >
                      Video URL (YouTube, Vimeo, Loom, or MP4) *
                    </label>
                    <input
                      id="lesson-video-url"
                      type="url"
                      value={videoUrlInput}
                      onChange={(e) => setVideoUrlInput(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=... or https://.../video.mp4"
                      className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none"
                    />
                  </div>
                ) : (
                  <div key="file-upload-box">
                    <p className="mb-1.5 text-xs font-semibold text-foreground">
                      {selectedType === "Video"
                        ? "Video Upload *"
                        : "Document Upload (Optional)"}
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept={
                        selectedType === "Video"
                          ? "video/mp4,video/webm"
                          : "application/pdf,image/*"
                      }
                      onChange={(e) =>
                        void handleFileSelected(e.target.files?.[0])
                      }
                      className="sr-only"
                    />
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full flex-col items-center justify-center border border-dashed border-primary/40 bg-surface-lavender/40 px-4 py-6 text-center transition-colors hover:bg-surface-lavender/70 disabled:opacity-60"
                    >
                      {isUploading ? (
                        <Loader2 className="mb-2 size-6 animate-spin text-primary" />
                      ) : uploadedMedia ? (
                        <CheckCircle2 className="mb-2 size-6 text-emerald-600" />
                      ) : (
                        <UploadCloud className="mb-2 size-6 text-primary" />
                      )}
                      <span className="text-xs font-semibold text-foreground">
                        {isUploading
                          ? "Uploading to ImageKit..."
                          : uploadedMedia
                            ? uploadedMedia.name
                            : `Click to upload ${selectedType.toLowerCase()}`}
                      </span>
                      <span className="mt-0.5 text-[11px] text-muted-foreground">
                        MP4, WebM, or PDF via ImageKit
                      </span>
                    </button>
                  </div>
                )}

                {selectedType === "Document" && (
                  <div>
                    <label
                      htmlFor="lesson-article-content"
                      className="mb-1.5 block text-xs font-semibold text-foreground"
                    >
                      Article / Reading Content
                    </label>
                    <textarea
                      id="lesson-article-content"
                      rows={4}
                      value={articleContent}
                      onChange={(e) => setArticleContent(e.target.value)}
                      placeholder="Write lesson notes, reading material, or code snippets..."
                      className="w-full border border-input bg-surface-subtle p-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="lesson-duration"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  Duration (minutes)
                </label>
                <input
                  id="lesson-duration"
                  type="number"
                  min={1}
                  max={600}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="h-9 w-full border border-input bg-surface-subtle px-3 text-xs text-foreground focus:border-primary focus:bg-white focus:outline-none"
                />
              </div>
              <label className="mt-5 flex cursor-pointer items-center gap-2 border border-border bg-surface-subtle px-3 text-xs font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={isPreview}
                  onChange={(e) => setIsPreview(e.target.checked)}
                  className="accent-primary"
                />
                <span>Free Preview</span>
              </label>
            </div>

            <div>
              <label
                htmlFor="lesson-desc"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Description
              </label>
              <textarea
                id="lesson-desc"
                rows={3}
                placeholder="Describe what students will learn..."
                {...register("description")}
                className="w-full border border-input bg-surface-subtle p-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none"
              />
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              <Plus className="size-4" />
              <span>{isSubmitting ? "Adding..." : "Add Lesson"}</span>
            </Button>
          </form>
        </aside>
        </div>
      )}

      {activeTab === "resources" && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="border border-border bg-white p-5 lg:col-span-7">
            <h2 className="text-base font-semibold text-foreground">
              Course Resources &amp; Materials
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Attach downloadable PDFs, slides, starter code links, or study
              guides to your course.
            </p>

            {lessons.length === 0 ? (
              <p className="mt-6 border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                No lessons or resources added yet. Use the form on the right to
                upload or link a resource.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {lessons.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileText className="size-4 shrink-0 text-primary" />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {item.duration}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteLesson(item.id, item.title)}
                      className="inline-flex size-8 items-center justify-center text-muted-foreground hover:bg-muted hover:text-destructive"
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <aside className="lg:col-span-5">
            <form
              onSubmit={handleAddResource}
              className="space-y-4 border border-border bg-white p-5"
            >
              <div className="flex items-center gap-2 border-b border-border/70 pb-3">
                <FolderOpen className="size-4 text-primary" />
                <h2 className="text-sm font-semibold text-foreground">
                  Add Resource
                </h2>
              </div>

              <div>
                <label
                  htmlFor="resource-title"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  Resource Title *
                </label>
                <input
                  id="resource-title"
                  type="text"
                  value={resourceTitle}
                  onChange={(e) => setResourceTitle(e.target.value)}
                  placeholder="e.g. Course Slides & Cheat Sheet (PDF)"
                  className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs text-foreground focus:border-primary focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <input
                  ref={resourceFileInputRef}
                  type="file"
                  accept="application/pdf,.zip,.doc,.docx,image/*"
                  className="sr-only"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setIsUploadingResource(true);
                    try {
                      const uploaded = await uploadService.uploadFile(
                        file,
                        "resources"
                      );
                      setResourceUrlInput(uploaded.url);
                      if (!resourceTitle.trim()) {
                        setResourceTitle(uploaded.name);
                      }
                      toast.success(`Uploaded "${uploaded.name}" to ImageKit.`);
                    } catch (err) {
                      toast.error(
                        getApiErrorMessage(err, "Resource upload failed.")
                      );
                    } finally {
                      setIsUploadingResource(false);
                      e.target.value = "";
                    }
                  }}
                />
                <button
                  type="button"
                  disabled={isUploadingResource}
                  onClick={() => resourceFileInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 border border-dashed border-primary/40 bg-surface-lavender/40 px-4 py-4 text-xs font-semibold text-foreground hover:bg-surface-lavender/70 disabled:opacity-60"
                >
                  {isUploadingResource ? (
                    <Loader2 className="size-4 animate-spin text-primary" />
                  ) : (
                    <UploadCloud className="size-4 text-primary" />
                  )}
                  <span>
                    {isUploadingResource
                      ? "Uploading file..."
                      : "Upload PDF / Document to ImageKit"}
                  </span>
                </button>
              </div>

              <div>
                <label
                  htmlFor="resource-url"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  Or External Resource URL
                </label>
                <input
                  id="resource-url"
                  type="url"
                  value={resourceUrlInput}
                  onChange={(e) => setResourceUrlInput(e.target.value)}
                  placeholder="https://drive.google.com/... or GitHub repo link"
                  className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs text-foreground focus:border-primary focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="resource-notes"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  Notes / Instructions
                </label>
                <textarea
                  id="resource-notes"
                  rows={3}
                  value={resourceNotes}
                  onChange={(e) => setResourceNotes(e.target.value)}
                  placeholder="Explain how students should use this resource..."
                  className="w-full border border-input bg-surface-subtle p-3 text-xs text-foreground focus:border-primary focus:bg-white focus:outline-none"
                />
              </div>

              <Button
                type="submit"
                className="h-10 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                <Plus className="size-4" />
                <span>Add Resource</span>
              </Button>
            </form>
          </aside>
        </div>
      )}

      {activeTab === "settings" && (
        <div className="border border-border bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Course Quick Settings
              </h2>
              <p className="text-xs text-muted-foreground">
                Update pricing, difficulty, language, or submit your course for
                Admin review.
              </p>
            </div>
            <Button
              variant="outline"
              render={<Link to={`/educator/courses/${course.slug}/edit`} />}
              className="h-9 rounded-none text-xs font-semibold"
            >
              <Edit3 className="size-3.5" />
              <span>Full Course Editor</span>
            </Button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="quick-price"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Course Price (USD)
              </label>
              <input
                id="quick-price"
                type="number"
                min={0}
                step="0.01"
                value={settingsPrice !== "" ? settingsPrice : String(course.price)}
                onChange={(e) => setSettingsPrice(e.target.value)}
                className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs text-foreground focus:border-primary focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="quick-level"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Difficulty Level
              </label>
              <select
                id="quick-level"
                value={settingsLevel || course.level}
                onChange={(e) =>
                  setSettingsLevel(
                    e.target.value as "Beginner" | "Intermediate" | "Advanced"
                  )
                }
                className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs text-foreground focus:border-primary focus:bg-white focus:outline-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="quick-language"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Language
              </label>
              <select
                id="quick-language"
                value={settingsLanguage || course.language || "English"}
                onChange={(e) => setSettingsLanguage(e.target.value)}
                className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs text-foreground focus:border-primary focus:bg-white focus:outline-none"
              >
                <option value="English">English</option>
                <option value="French">French</option>
                <option value="Spanish">Spanish</option>
                <option value="Arabic">Arabic</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isSavingSettings}
              onClick={() => void handleSaveCourseSettings(false)}
              className="h-10 rounded-none px-5 text-xs font-semibold"
            >
              {isSavingSettings ? "Saving..." : "Save Settings"}
            </Button>
            <Button
              type="button"
              disabled={isSavingSettings}
              onClick={() => void handleSaveCourseSettings(true)}
              className="h-10 rounded-none bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              {isSavingSettings ? "Submitting..." : "Save & Submit for Review"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
