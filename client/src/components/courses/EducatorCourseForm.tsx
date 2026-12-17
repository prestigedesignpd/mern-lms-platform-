import { useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Eye,
  Play,
  Plus,
  Save,
  Send,
  Settings,
  Tag,
  UploadCloud,
  Users,
  X,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  educatorCourseSchema,
  type EducatorCourseFormValues,
} from "@/schemas/course.schema";
import { courseService } from "@/services/course.service";
import { uploadService } from "@/services/upload.service";
import { useAuthStore } from "@/store";
import type { EducatorCourseSummary } from "@/types/educator.types";

interface EducatorCourseFormProps {
  mode: "create" | "edit";
  initialCourse?: EducatorCourseSummary;
}

export function EducatorCourseForm({
  mode,
  initialCourse,
}: EducatorCourseFormProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentUserName = useAuthStore((state) => state.user?.name);
  const categoriesQuery = useQuery({
    queryKey: ["public-categories"],
    queryFn: () => courseService.getCategories(),
  });
  const categories = categoriesQuery.data ?? [];
  const [tags, setTags] = useState<string[]>(initialCourse?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(
    initialCourse?.thumbnailUrl ?? null
  );
  const [thumbnailFileId, setThumbnailFileId] = useState<string | undefined>(
    undefined
  );
  const [isUploadingThumbnail, setIsUploadingThumbnail] = useState(false);
  const [thumbnailUrlInput, setThumbnailUrlInput] = useState(
    initialCourse?.thumbnailUrl ?? ""
  );
  const [subtitle, setSubtitle] = useState(initialCourse?.subtitle ?? "");
  const [language, setLanguage] = useState(initialCourse?.language ?? "English");
  const [highlights, setHighlights] = useState<string[]>(
    initialCourse?.highlights ?? []
  );
  const [highlightInput, setHighlightInput] = useState("");
  const [requirements, setRequirements] = useState<string[]>(
    initialCourse?.requirements ?? []
  );
  const [requirementInput, setRequirementInput] = useState("");
  const [targetAudience, setTargetAudience] = useState<string[]>(
    initialCourse?.targetAudience ?? []
  );
  const [audienceInput, setAudienceInput] = useState("");
  const thumbnailInputRef = useRef<HTMLInputElement | null>(null);
  const redirectToLessonsRef = useRef(false);

  const addListItem = (
    raw: string,
    list: string[],
    setList: (next: string[]) => void,
    clear: () => void
  ) => {
    const cleaned = raw.trim();
    if (cleaned && !list.includes(cleaned)) {
      setList([...list, cleaned]);
    }
    clear();
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EducatorCourseFormValues>({
    resolver: zodResolver(educatorCourseSchema),
    defaultValues: {
      title: initialCourse?.title ?? "",
      category: initialCourse?.category ?? "",
      level: initialCourse?.level ?? "Beginner",
      description: initialCourse?.description ?? "",
      status: initialCourse?.status ?? "Published",
      price: initialCourse?.price ?? 0,
      featured: initialCourse?.featured ?? false,
      allowReviews: initialCourse?.allowReviews ?? true,
    },
  });

  const watchedTitle = watch("title");
  const watchedLevel = watch("level");
  const watchedStatus = watch("status");
  const watchedFeatured = watch("featured");
  const watchedAllowReviews = watch("allowReviews");

  const handleAddTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const cleaned = tagInput.trim().replace(/,$/, "");
      if (cleaned && !tags.includes(cleaned)) {
        setTags((prev) => [...prev, cleaned]);
      }
      setTagInput("");
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const onSubmit = async (values: EducatorCourseFormValues) => {
    try {
      if (mode === "create") {
        const created = await courseService.createCourse({
          title: values.title,
          ...(subtitle.trim() ? { subtitle: subtitle.trim() } : {}),
          description: values.description,
          categoryId: values.category,
          level: values.level,
          language,
          price: Number(values.price ?? 0),
          ...(thumbnailPreview ? { thumbnailUrl: thumbnailPreview } : {}),
          ...(thumbnailFileId ? { thumbnailFileId } : {}),
          ...(highlights.length > 0 ? { highlights } : {}),
          ...(requirements.length > 0 ? { requirements } : {}),
          ...(targetAudience.length > 0 ? { targetAudience } : {}),
        });
        if (values.status === "Published" && created.id) {
          await courseService.submitCourseForReview(created.id);
        }
        toast.success(
          values.status === "Published"
            ? `Course "${values.title}" created and submitted for Admin approval!`
            : `Course "${values.title}" saved as draft!`
        );
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["educator-my-courses"] }),
          queryClient.invalidateQueries({ queryKey: ["admin-courses"] }),
          queryClient.invalidateQueries({ queryKey: ["admin-approvals"] }),
        ]);
        const shouldGoToLessons = redirectToLessonsRef.current;
        redirectToLessonsRef.current = false;
        if (shouldGoToLessons && created.slug) {
          navigate(`/educator/courses/${created.slug}/lessons`);
          return;
        }
        navigate("/educator/courses");
        return;
      } else if (initialCourse?.id) {
        await courseService.updateCourse(initialCourse.id, {
          title: values.title,
          ...(subtitle.trim() ? { subtitle: subtitle.trim() } : {}),
          description: values.description,
          categoryId: values.category,
          level: values.level,
          language,
          price: Number(values.price ?? 0),
          ...(thumbnailPreview ? { thumbnailUrl: thumbnailPreview } : {}),
          ...(thumbnailFileId ? { thumbnailFileId } : {}),
          ...(highlights.length > 0 ? { highlights } : {}),
          ...(requirements.length > 0 ? { requirements } : {}),
          ...(targetAudience.length > 0 ? { targetAudience } : {}),
        });
        if (values.status === "Published") {
          await courseService.submitCourseForReview(initialCourse.id);
        }
        toast.success(`Course "${values.title}" updated!`);
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["educator-my-courses"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-courses"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-approvals"] }),
      ]);
      navigate("/educator/courses");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to save course. Please check all required fields.";
      toast.error(message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {mode === "create" ? "Create Course" : "Edit Course"}
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              {mode === "create"
                ? "Share your expertise and create an amazing learning experience."
                : "Update your course details, media, and settings."}
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Course editor illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="grid gap-5 lg:grid-cols-12"
      >
        {/* Left Main Form */}
        <div className="space-y-5 lg:col-span-8">
          <div className="border border-border bg-white p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-2 border-b border-border/70 pb-3">
              <BookOpen className="size-4 text-primary" />
              <h2 className="text-base font-extrabold text-foreground">
                Course Information
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="course-title"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  Course Title *
                </label>
                <input
                  id="course-title"
                  type="text"
                  placeholder="Enter course title..."
                  {...register("title")}
                  className="h-11 w-full border border-input bg-surface-subtle px-3.5 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none sm:h-10 sm:text-sm"
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="course-category"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    Course Category *
                  </label>
                  <select
                    id="course-category"
                    {...register("category")}
                    disabled={categoriesQuery.isLoading}
                    className="h-11 w-full border border-input bg-surface-subtle px-3 text-sm text-foreground focus:border-primary focus:bg-white focus:outline-none sm:h-10"
                  >
                    <option value="">
                      {categoriesQuery.isLoading
                        ? "Loading categories..."
                        : "Select category"}
                    </option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.category.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="course-level"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    Difficulty Level *
                  </label>
                  <select
                    id="course-level"
                    {...register("level")}
                    className="h-11 w-full border border-input bg-surface-subtle px-3 text-sm text-foreground focus:border-primary focus:bg-white focus:outline-none sm:h-10"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="course-subtitle"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    Short Subtitle
                  </label>
                  <input
                    id="course-subtitle"
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. Master React, TypeScript & API architecture"
                    className="h-11 w-full border border-input bg-surface-subtle px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none sm:h-10"
                  />
                </div>
                <div>
                  <label
                    htmlFor="course-language"
                    className="mb-1.5 block text-xs font-bold text-foreground"
                  >
                    Course Language
                  </label>
                  <select
                    id="course-language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="h-11 w-full border border-input bg-surface-subtle px-3 text-sm text-foreground focus:border-primary focus:bg-white focus:outline-none sm:h-10"
                  >
                    <option value="English">English</option>
                    <option value="French">French</option>
                    <option value="Spanish">Spanish</option>
                    <option value="Arabic">Arabic</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="course-description"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  Course Description *
                </label>
                <textarea
                  id="course-description"
                  rows={5}
                  placeholder="Describe your course in detail..."
                  {...register("description")}
                  className="w-full border border-input bg-surface-subtle p-3.5 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none sm:text-sm"
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.description.message}
                  </p>
                )}
              </div>

              {/* Thumbnail Upload */}
              <div>
                <p className="mb-1.5 text-xs font-bold text-foreground">
                  Course Thumbnail *
                </p>
                <div className="grid gap-3 sm:grid-cols-12">
                  {thumbnailPreview && (
                    <div className="relative border border-border bg-muted sm:col-span-5">
                      <img
                        src={thumbnailPreview}
                        alt="Course thumbnail preview"
                        className="aspect-[16/10] h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setThumbnailPreview(null)}
                        aria-label="Remove thumbnail"
                        className="absolute right-2 top-2 inline-flex size-6 items-center justify-center bg-slate-950/75 text-white hover:bg-slate-950"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  )}

                  <input
                    ref={thumbnailInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={async (e: ChangeEvent<HTMLInputElement>) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > 5 * 1024 * 1024) {
                        toast.error("Thumbnail image must be 5MB or smaller.");
                        return;
                      }
                      setIsUploadingThumbnail(true);
                      try {
                        const uploaded = await uploadService.uploadFile(
                          file,
                          "thumbnails"
                        );
                        setThumbnailPreview(uploaded.url);
                        setThumbnailFileId(uploaded.fileId);
                        toast.success("Thumbnail uploaded to ImageKit.");
                      } catch {
                        toast.error(
                          "Failed to upload thumbnail. Please try again."
                        );
                      } finally {
                        setIsUploadingThumbnail(false);
                        e.target.value = "";
                      }
                    }}
                  />

                  <button
                    type="button"
                    disabled={isUploadingThumbnail}
                    onClick={() => thumbnailInputRef.current?.click()}
                    className={cn(
                      "flex flex-col items-center justify-center border border-dashed border-primary/40 bg-surface-lavender/40 px-4 py-7 text-center transition-colors hover:bg-surface-lavender/70 disabled:opacity-60",
                      thumbnailPreview ? "sm:col-span-7" : "sm:col-span-12"
                    )}
                  >
                    <UploadCloud className="mb-2 size-7 text-primary" />
                    <span className="text-xs font-bold text-foreground">
                      {isUploadingThumbnail
                        ? "Uploading to ImageKit..."
                        : thumbnailPreview
                          ? "Click to upload new image"
                          : "Click to upload or drag and drop"}
                    </span>
                    <span className="mt-0.5 text-[11px] text-muted-foreground">
                      PNG, JPG, or WebP (Max 5MB)
                    </span>
                  </button>
                </div>

                <div className="mt-2.5 flex gap-2">
                  <input
                    type="url"
                    value={thumbnailUrlInput}
                    onChange={(e) => setThumbnailUrlInput(e.target.value)}
                    placeholder="Or paste an online thumbnail image URL (https://...)"
                    className="h-9 flex-1 border border-input bg-surface-subtle px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const trimmed = thumbnailUrlInput.trim();
                      if (!trimmed) return;
                      setThumbnailPreview(trimmed);
                      setThumbnailFileId(undefined);
                      toast.success("Thumbnail URL applied.");
                    }}
                    className="h-9 rounded-none px-3 text-xs font-semibold"
                  >
                    Apply URL
                  </Button>
                </div>
              </div>

              {/* Structured Course Outcomes */}
              <div className="grid gap-4 border-t border-border/70 pt-4 sm:grid-cols-3">
                {[
                  {
                    label: "What You'll Learn",
                    placeholder: "e.g. Build REST APIs",
                    items: highlights,
                    value: highlightInput,
                    setValue: setHighlightInput,
                    setItems: setHighlights,
                  },
                  {
                    label: "Requirements",
                    placeholder: "e.g. Basic JS knowledge",
                    items: requirements,
                    value: requirementInput,
                    setValue: setRequirementInput,
                    setItems: setRequirements,
                  },
                  {
                    label: "Who This Course Is For",
                    placeholder: "e.g. Junior Developers",
                    items: targetAudience,
                    value: audienceInput,
                    setValue: setAudienceInput,
                    setItems: setTargetAudience,
                  },
                ].map((group) => (
                  <div key={group.label} className="space-y-2">
                    <p className="text-xs font-bold text-foreground">
                      {group.label}
                    </p>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={group.value}
                        onChange={(e) => group.setValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addListItem(
                              group.value,
                              group.items,
                              group.setItems,
                              () => group.setValue("")
                            );
                          }
                        }}
                        placeholder={group.placeholder}
                        className="h-8 min-w-0 flex-1 border border-input bg-surface-subtle px-2.5 text-xs text-foreground focus:border-primary focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          addListItem(
                            group.value,
                            group.items,
                            group.setItems,
                            () => group.setValue("")
                          )
                        }
                        className="inline-flex h-8 shrink-0 items-center border border-border bg-white px-2 text-xs font-bold text-primary hover:bg-muted"
                      >
                        +
                      </button>
                    </div>
                    {group.items.length > 0 && (
                      <ul className="space-y-1">
                        {group.items.map((item) => (
                          <li
                            key={item}
                            className="flex items-center justify-between gap-1.5 bg-surface-subtle px-2 py-1 text-[11px] text-foreground"
                          >
                            <span className="truncate">{item}</span>
                            <button
                              type="button"
                              onClick={() =>
                                group.setItems(
                                  group.items.filter((i) => i !== item)
                                )
                              }
                              aria-label={`Remove ${item}`}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <X className="size-3" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Course Content */}
          <div className="border border-border bg-white p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-foreground">
                  Course Content
                </h2>
                <p className="text-xs text-muted-foreground">
                  Add lessons, videos, documents, and quizzes to your course.
                </p>
              </div>
              {mode === "edit" && initialCourse && (
                <Link
                  to={`/educator/courses/${initialCourse.slug}/lessons`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover"
                >
                  <span>Manage Lessons</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              )}
            </div>

            {mode === "edit" && initialCourse && (
              <p className="mb-4 border border-border bg-surface-subtle/50 px-4 py-3 text-xs text-muted-foreground">
                Use &ldquo;Manage Lessons&rdquo; to add or reorder sections,
                videos, and quizzes for this course.
              </p>
            )}

            {initialCourse?.slug ? (
              <Button
                type="button"
                variant="outline"
                render={
                  <Link to={`/educator/courses/${initialCourse.slug}/lessons`} />
                }
                className="h-10 w-full rounded-none border-primary/30 bg-primary-soft/40 text-xs font-bold text-primary hover:bg-primary-soft"
              >
                <Plus className="size-4" />
                <span>Add Lesson</span>
              </Button>
            ) : (
              <Button
                type="submit"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => {
                  redirectToLessonsRef.current = true;
                }}
                className="h-10 w-full rounded-none border-primary/30 bg-primary-soft/40 text-xs font-bold text-primary hover:bg-primary-soft"
              >
                <Plus className="size-4" />
                <span>Save Course &amp; Add Lessons</span>
              </Button>
            )}
          </div>
        </div>

        {/* Right Settings & Preview Sidebar */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="border border-border bg-white p-5">
            <div className="mb-4 flex items-center gap-2 border-b border-border/70 pb-3">
              <Settings className="size-4 text-primary" />
              <h2 className="text-base font-extrabold text-foreground">
                Course Settings
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <p className="mb-1.5 text-xs font-bold text-foreground">
                  Course Status *
                </p>
                <div className="grid grid-cols-2 border border-border bg-surface-subtle p-1">
                  {(["Published", "Draft"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() =>
                        setValue("status", status, { shouldValidate: true })
                      }
                      className={cn(
                        "py-2 text-xs font-bold transition-colors",
                        watchedStatus === status
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="course-price"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  Price (USD) *
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                    $
                  </span>
                  <input
                    id="course-price"
                    type="number"
                    step="0.01"
                    min="0"
                    {...register("price", { valueAsNumber: true })}
                    className="h-10 w-full border border-input bg-surface-subtle pl-7 pr-3 text-sm font-semibold text-foreground focus:border-primary focus:bg-white focus:outline-none"
                  />
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Set to 0 for a free course
                </p>
                {errors.price && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.price.message}
                  </p>
                )}
              </div>

              {/* Tags */}
              <div>
                <label
                  htmlFor="course-tags"
                  className="mb-1.5 block text-xs font-bold text-foreground"
                >
                  Tags
                </label>
                <div className="relative">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="course-tags"
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleAddTagKeyDown}
                    placeholder="Type tag and press Enter..."
                    className="h-10 w-full border border-input bg-surface-subtle pl-8.5 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none"
                  />
                </div>
                {tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 border border-border bg-primary-soft/60 px-2 py-0.5 text-[11px] font-semibold text-primary"
                      >
                        <span>{tag}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          aria-label={`Remove ${tag}`}
                        >
                          <X className="size-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Toggles */}
              <div className="space-y-3 border-t border-border/70 pt-3">
                <label className="flex cursor-pointer items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      Featured Course
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Show this course on homepage
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={watchedFeatured}
                    onChange={(e) => setValue("featured", e.target.checked)}
                    className="size-4 accent-primary"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      Allow Reviews
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Let students review this course
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={watchedAllowReviews}
                    onChange={(e) => setValue("allowReviews", e.target.checked)}
                    className="size-4 accent-primary"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Live Course Preview */}
          <div className="border border-border bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-foreground">
              <Eye className="size-4 text-primary" />
              <span>Course Preview</span>
            </div>

            <div className="border border-border bg-surface-subtle/40 p-3">
              <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-indigo-100">
                {thumbnailPreview ? (
                  <img
                    src={thumbnailPreview}
                    alt="Preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary text-white">
                    <Play className="ml-0.5 size-4 fill-current" />
                  </span>
                )}
              </div>

              <p className="mt-3 truncate text-sm font-extrabold text-foreground">
                {watchedTitle.trim() || "Course Title"}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {currentUserName ?? "Course Instructor"}
              </p>
              <div className="mt-2 flex items-center gap-3 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Users className="size-3" />
                  {initialCourse?.studentsCount ?? 0} students
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3" />
                  {initialCourse?.durationLabel ?? "0h 0m"}
                </span>
                <span>{watchedLevel}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setValue("status", "Draft");
                  toast.success("Saved as draft.");
                }}
                className="h-10 rounded-none text-xs font-semibold"
              >
                <Save className="size-3.5" />
                <span>Save Draft</span>
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-10 rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                <Send className="size-3.5" />
                <span>
                  {isSubmitting
                    ? "Saving..."
                    : mode === "create"
                      ? "Publish Course"
                      : "Update Course"}
                </span>
              </Button>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
