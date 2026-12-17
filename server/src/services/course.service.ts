import { ROLES, type UserRole } from "../constants/roles";
import { Category } from "../models/Category.model";
import { Course } from "../models/Course.model";
import { Enrollment } from "../models/Enrollment.model";
import { Lesson } from "../models/Lesson.model";
import { Section } from "../models/Section.model";
import { ApiError } from "../utils/ApiError";

function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base || "course"}-${Date.now().toString(36)}`;
}

export const courseService = {
  async listPublicCourses(query: {
    search?: string;
    category?: string;
    level?: "Beginner" | "Intermediate" | "Advanced";
    price?: "all" | "free" | "paid";
    sort?: "popular" | "newest" | "rating" | "price-asc" | "price-desc";
    page: number;
    limit: number;
  }) {
    const filter: Record<string, unknown> = { status: "published" };

    if (query.search) {
      filter.$text = { $search: query.search };
    }
    if (query.level) {
      filter.level = query.level;
    }
    if (query.price === "free") {
      filter.price = 0;
    } else if (query.price === "paid") {
      filter.price = { $gt: 0 };
    }
    if (query.category) {
      const cat = await Category.findOne({ slug: query.category.toLowerCase() });
      if (cat) {
        filter.category = cat._id;
      } else {
        return { items: [], total: 0, page: query.page, totalPages: 1 };
      }
    }

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      popular: { studentsCount: -1 },
      newest: { createdAt: -1 },
      rating: { ratingAverage: -1 },
      "price-asc": { price: 1 },
      "price-desc": { price: -1 },
    };
    const sortBy = sortMap[query.sort ?? "popular"] ?? { studentsCount: -1 };

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      Course.find(filter)
        .populate("instructor", "name avatarUrl")
        .populate("category", "name slug")
        .sort(sortBy)
        .skip(skip)
        .limit(query.limit),
      Course.countDocuments(filter),
    ]);

    return {
      items,
      total,
      page: query.page,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    };
  },

  async getCourseBySlug(
    slug: string,
    viewer?: { id: string; role: UserRole }
  ) {
    const course = await Course.findOne({ slug: slug.toLowerCase() })
      .populate("instructor", "name avatarUrl bio")
      .populate("category", "name slug");

    if (!course) {
      throw new ApiError(404, "Course not found.");
    }

    const isOwner =
      viewer?.role === ROLES.EDUCATOR &&
      course.instructor._id.toString() === viewer.id;
    const isAdmin = viewer?.role === ROLES.ADMIN;

    if (course.status !== "published" && !isOwner && !isAdmin) {
      throw new ApiError(404, "Course not found.");
    }

    const [sections, lessons] = await Promise.all([
      Section.find({ course: course._id }).sort({ order: 1 }),
      Lesson.find({ course: course._id })
        .select("-videoFileId -videoUrl")
        .sort({ order: 1 }),
    ]);

    let isEnrolled = false;
    if (viewer) {
      const enrollment = await Enrollment.findOne({
        student: viewer.id,
        course: course._id,
      });
      isEnrolled = Boolean(enrollment);
    }

    return {
      course,
      sections,
      lessons,
      isEnrolled,
    };
  },

  async createCourse(
    instructorId: string,
    payload: {
      title: string;
      subtitle?: string;
      description: string;
      categoryId: string;
      level: "Beginner" | "Intermediate" | "Advanced";
      price: number;
      currency: string;
      thumbnailUrl?: string;
      thumbnailFileId?: string;
      language: string;
      highlights?: string[];
      requirements?: string[];
      targetAudience?: string[];
    }
  ) {
    const category = await Category.findById(payload.categoryId);
    if (!category) {
      throw new ApiError(404, "Category not found.");
    }

    const course = await Course.create({
      title: payload.title,
      slug: slugify(payload.title),
      ...(payload.subtitle !== undefined ? { subtitle: payload.subtitle } : {}),
      description: payload.description,
      instructor: instructorId,
      category: category._id,
      level: payload.level,
      price: payload.price,
      currency: payload.currency,
      ...(payload.thumbnailUrl !== undefined
        ? { thumbnailUrl: payload.thumbnailUrl }
        : {}),
      ...(payload.thumbnailFileId !== undefined
        ? { thumbnailFileId: payload.thumbnailFileId }
        : {}),
      language: payload.language,
      highlights: payload.highlights ?? [],
      requirements: payload.requirements ?? [],
      targetAudience: payload.targetAudience ?? [],
      status: "draft",
    });

    return course;
  },

  async updateCourse(
    courseId: string,
    actor: { id: string; role: UserRole },
    payload: Record<string, unknown>
  ) {
    const course = await Course.findById(courseId);
    if (!course) {
      throw new ApiError(404, "Course not found.");
    }

    if (
      actor.role !== ROLES.ADMIN &&
      course.instructor.toString() !== actor.id
    ) {
      throw new ApiError(403, "You can only modify your own courses.");
    }

    Object.assign(course, payload);
    await course.save();
    return course;
  },

  async submitCourseForReview(courseId: string, educatorId: string) {
    const course = await Course.findById(courseId);
    if (!course) {
      throw new ApiError(404, "Course not found.");
    }
    if (course.instructor.toString() !== educatorId) {
      throw new ApiError(403, "You can only submit your own courses.");
    }

    course.status = "pending";
    course.set("rejectionReason", undefined);
    await course.save();
    return { status: course.status };
  },

  async createSection(
    educatorId: string,
    payload: { courseId: string; title: string; order: number }
  ) {
    const course = await Course.findById(payload.courseId);
    if (!course) throw new ApiError(404, "Course not found.");
    if (course.instructor.toString() !== educatorId) {
      throw new ApiError(403, "You can only edit your own course curriculum.");
    }

    return Section.create({
      course: course._id,
      title: payload.title,
      order: payload.order,
    });
  },

  async createLesson(
    educatorId: string,
    payload: {
      courseId: string;
      sectionId: string;
      title: string;
      type: "video" | "article" | "quiz";
      order: number;
      durationSeconds: number;
      isPreview: boolean;
      videoFileId?: string;
      videoUrl?: string;
      content?: string;
    }
  ) {
    const course = await Course.findById(payload.courseId);
    if (!course) throw new ApiError(404, "Course not found.");
    if (course.instructor.toString() !== educatorId) {
      throw new ApiError(403, "You can only edit your own course lessons.");
    }

    const section = await Section.findOne({
      _id: payload.sectionId,
      course: course._id,
    });
    if (!section) {
      throw new ApiError(404, "Section not found for this course.");
    }

    const lesson = await Lesson.create({
      course: course._id,
      section: section._id,
      title: payload.title,
      type: payload.type,
      order: payload.order,
      durationSeconds: payload.durationSeconds,
      isPreview: payload.isPreview,
      ...(payload.videoFileId !== undefined
        ? { videoFileId: payload.videoFileId }
        : {}),
      ...(payload.videoUrl !== undefined ? { videoUrl: payload.videoUrl } : {}),
      ...(payload.content !== undefined ? { content: payload.content } : {}),
    });

    course.lessonsCount += 1;
    course.durationSeconds += payload.durationSeconds;
    await course.save();

    return lesson;
  },

  async updateSection(
    sectionId: string,
    actor: { id: string; role: UserRole },
    payload: { title?: string; order?: number }
  ) {
    const section = await Section.findById(sectionId);
    if (!section) throw new ApiError(404, "Section not found.");
    const course = await Course.findById(section.course);
    if (!course) throw new ApiError(404, "Course not found.");
    if (
      actor.role !== ROLES.ADMIN &&
      course.instructor.toString() !== actor.id
    ) {
      throw new ApiError(403, "You can only modify your own sections.");
    }
    if (payload.title !== undefined) section.title = payload.title;
    if (payload.order !== undefined) section.order = payload.order;
    await section.save();
    return section;
  },

  async deleteSection(
    sectionId: string,
    actor: { id: string; role: UserRole }
  ) {
    const section = await Section.findById(sectionId);
    if (!section) throw new ApiError(404, "Section not found.");
    const course = await Course.findById(section.course);
    if (!course) throw new ApiError(404, "Course not found.");
    if (
      actor.role !== ROLES.ADMIN &&
      course.instructor.toString() !== actor.id
    ) {
      throw new ApiError(403, "You can only delete your own sections.");
    }

    const lessons = await Lesson.find({ section: section._id });
    const removedDuration = lessons.reduce((s, l) => s + l.durationSeconds, 0);
    await Lesson.deleteMany({ section: section._id });
    await section.deleteOne();

    course.lessonsCount = Math.max(0, course.lessonsCount - lessons.length);
    course.durationSeconds = Math.max(0, course.durationSeconds - removedDuration);
    await course.save();
    return { deleted: true };
  },

  async updateLesson(
    lessonId: string,
    actor: { id: string; role: UserRole },
    payload: Record<string, unknown>
  ) {
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) throw new ApiError(404, "Lesson not found.");
    const course = await Course.findById(lesson.course);
    if (!course) throw new ApiError(404, "Course not found.");
    if (
      actor.role !== ROLES.ADMIN &&
      course.instructor.toString() !== actor.id
    ) {
      throw new ApiError(403, "You can only modify your own lessons.");
    }
    Object.assign(lesson, payload);
    await lesson.save();
    return lesson;
  },

  async deleteLesson(
    lessonId: string,
    actor: { id: string; role: UserRole }
  ) {
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) throw new ApiError(404, "Lesson not found.");
    const course = await Course.findById(lesson.course);
    if (!course) throw new ApiError(404, "Course not found.");
    if (
      actor.role !== ROLES.ADMIN &&
      course.instructor.toString() !== actor.id
    ) {
      throw new ApiError(403, "You can only delete your own lessons.");
    }
    await lesson.deleteOne();
    course.lessonsCount = Math.max(0, course.lessonsCount - 1);
    course.durationSeconds = Math.max(
      0,
      course.durationSeconds - lesson.durationSeconds
    );
    await course.save();
    return { deleted: true };
  },

  async listEducatorCourses(educatorId: string) {
    return Course.find({ instructor: educatorId })
      .populate("category", "name slug")
      .sort({ updatedAt: -1 });
  },

  async deleteCourse(courseId: string, actor: { id: string; role: UserRole }) {
    const course = await Course.findById(courseId);
    if (!course) throw new ApiError(404, "Course not found.");
    if (
      actor.role !== ROLES.ADMIN &&
      course.instructor.toString() !== actor.id
    ) {
      throw new ApiError(403, "You can only delete your own courses.");
    }
    if (actor.role !== ROLES.ADMIN && course.status === "published") {
      throw new ApiError(
        400,
        "Published courses cannot be deleted directly by educators."
      );
    }
    await Promise.all([
      Lesson.deleteMany({ course: course._id }),
      Section.deleteMany({ course: course._id }),
      course.deleteOne(),
    ]);
    return { deleted: true };
  },
};
