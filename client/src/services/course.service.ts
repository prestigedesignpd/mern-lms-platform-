import { apiClient } from "@/services/api/axios";
import type {
  CategoryTone,
  CourseCardItem,
  CourseDetailsData,
  InstructorCardItem,
  InstructorProfileData,
} from "@/types/public.types";
import type {
  EnrolledCourseItem,
  StudentCertificateItem,
  StudentNotificationItem,
} from "@/types/student.types";

export interface CoursesQueryParams {
  search?: string;
  category?: string;
  level?: string;
  price?: "all" | "free" | "paid";
  sort?: "popular" | "newest" | "rating" | "price-asc" | "price-desc";
  page?: number;
  limit?: number;
}

export interface PublicCategoryItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  coursesCount: number;
}

export interface ServerCourseDoc {
  _id: string;
  slug: string;
  title: string;
  subtitle?: string;
  description?: string;
  level?: "Beginner" | "Intermediate" | "Advanced";
  language?: string;
  highlights?: string[];
  requirements?: string[];
  targetAudience?: string[];
  price: number;
  currency?: string;
  thumbnailUrl?: string;
  status?: "draft" | "pending" | "published" | "rejected";
  ratingAverage?: number;
  reviewsCount?: number;
  studentsCount?: number;
  durationSeconds?: number;
  lessonsCount?: number;
  updatedAt?: string;
  createdAt?: string;
  instructor?: {
    _id?: string;
    id?: string;
    name?: string;
    avatarUrl?: string;
  };
  category?: {
    _id?: string;
    id?: string;
    name?: string;
    slug?: string;
  };
}

export interface CoursesListResponse {
  items: ServerCourseDoc[];
  total: number;
  page: number;
  totalPages: number;
}

export interface CreateCoursePayload {
  title: string;
  subtitle?: string;
  description: string;
  categoryId: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  price: number;
  currency?: string;
  language?: string;
  thumbnailUrl?: string;
  thumbnailFileId?: string;
  highlights?: string[];
  requirements?: string[];
  targetAudience?: string[];
}

export interface UpdateLessonProgressPayload {
  courseId: string;
  lessonId: string;
  completed: boolean;
  watchedSeconds?: number;
}

export interface CreateReviewPayload {
  rating: number;
  comment: string;
}

export interface LessonQuizQuestion {
  prompt: string;
  options: string[];
  correctOptionIndex?: number;
  explanation?: string;
}

export interface LessonQuizResponse {
  id: string;
  lessonId: string;
  passingScorePercent: number;
  questions: LessonQuizQuestion[];
  latestAttempt: {
    scorePercent: number;
    passed: boolean;
    submittedAt: string;
  } | null;
}

export interface SubmitQuizResponse {
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  passingScorePercent: number;
  passed: boolean;
  results: {
    questionIndex: number;
    selectedOptionIndex: number;
    correctOptionIndex: number;
    isCorrect: boolean;
    explanation?: string;
  }[];
  progress?: {
    progressPercent: number;
    certificateId?: string;
  };
}

const VALID_TONES: Set<CategoryTone> = new Set([
  "programming",
  "design",
  "business",
  "marketing",
  "data-science",
  "personal-development",
  "cloud-devops",
  "ai-ml",
]);

export function toCategoryTone(slug?: string): CategoryTone {
  if (slug && VALID_TONES.has(slug as CategoryTone)) {
    return slug as CategoryTone;
  }
  return "programming";
}

export function formatDurationSeconds(totalSeconds = 0): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  if (hours === 0) {
    return `${Math.max(minutes, 1)}m`;
  }
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

export function formatCompactCount(count = 0): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(count >= 10000 ? 0 : 1)}K+`;
  }
  return String(count);
}

export function mapServerCourseToCardItem(doc: ServerCourseDoc): CourseCardItem {
  const instructorId = doc.instructor?._id ?? doc.instructor?.id ?? "instructor";
  const instructorName = doc.instructor?.name ?? "LMS Instructor";
  const avatarUrl =
    doc.instructor?.avatarUrl ??
    `https://ui-avatars.com/api/?name=${encodeURIComponent(instructorName)}&background=6D28D9&color=fff`;

  return {
    id: doc._id,
    slug: doc.slug,
    title: doc.title,
    category: toCategoryTone(doc.category?.slug),
    level: doc.level ?? "Beginner",
    thumbnailUrl:
      doc.thumbnailUrl ||
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
    instructor: {
      id: instructorId,
      name: instructorName,
      avatarUrl,
    },
    rating: Number((doc.ratingAverage ?? 0).toFixed(1)),
    reviewCountLabel: String(doc.reviewsCount ?? 0),
    durationLabel: formatDurationSeconds(doc.durationSeconds ?? 0),
    studentsLabel: formatCompactCount(doc.studentsCount ?? 0),
    price: doc.price ?? 0,
    currency: doc.currency ?? "USD",
  };
}

export interface ServerInstructorItem {
  id: string;
  name: string;
  avatarUrl?: string;
  bio?: string;
  specializations?: string[];
  coursesCount: number;
  studentsCount: number;
  rating: number;
}

export function mapServerInstructorToCardItem(
  inst: ServerInstructorItem
): InstructorCardItem {
  const firstSpec = inst.specializations?.[0] || "Course Instructor";
  return {
    id: inst.id,
    slug: inst.id,
    name: inst.name,
    role: firstSpec,
    specialty: inst.specializations?.join(" · ") || "Industry Educator",
    specializationGroup: firstSpec,
    coursesCount: inst.coursesCount ?? 0,
    avatarUrl:
      inst.avatarUrl ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(inst.name)}&background=6D28D9&color=fff`,
    rating: Number((inst.rating ?? 4.8).toFixed(1)),
    studentsLabel: formatCompactCount(inst.studentsCount ?? 0),
  };
}

export const courseService = {
  async getInstructors() {
    const { data } = await apiClient.get<{ items: ServerInstructorItem[] }>(
      "/instructors"
    );
    return data.items.map(mapServerInstructorToCardItem);
  },

  async getInstructorById(id: string): Promise<InstructorProfileData> {
    const { data } = await apiClient.get<{
      instructor: {
        id: string;
        name: string;
        avatarUrl?: string;
        bio?: string;
        location?: string;
        specializations?: string[];
      };
      courses: ServerCourseDoc[];
    }>(`/instructors/${encodeURIComponent(id)}`);

    const mappedCourses = data.courses.map(mapServerCourseToCardItem);
    const totalStudents = data.courses.reduce(
      (sum, c) => sum + (c.studentsCount ?? 0),
      0
    );
    const rated = data.courses.filter((c) => (c.ratingAverage ?? 0) > 0);
    const avgRating =
      rated.length > 0
        ? rated.reduce((sum, c) => sum + (c.ratingAverage ?? 0), 0) /
          rated.length
        : 4.8;
    const specs = data.instructor.specializations ?? [];

    return {
      id: data.instructor.id,
      slug: data.instructor.id,
      name: data.instructor.name,
      role: specs[0] || "Course Instructor",
      specialty: specs.join(" · ") || "Industry Educator",
      specializationGroup: specs[0] || "General",
      coursesCount: mappedCourses.length,
      avatarUrl:
        data.instructor.avatarUrl ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(data.instructor.name)}&background=6D28D9&color=fff`,
      rating: Number(avgRating.toFixed(1)),
      studentsLabel: formatCompactCount(totalStudents),
      bio: data.instructor.bio || "Experienced educator on our LMS platform.",
      about:
        data.instructor.bio ||
        "Sharing practical, real-world skills through structured video lessons and hands-on projects.",
      location: data.instructor.location || "Remote",
      website: "",
      email: "",
      reviewsCountLabel: String(
        data.courses.reduce((sum, c) => sum + (c.reviewsCount ?? 0), 0)
      ),
      specializations: specs,
      courses: mappedCourses,
      ratingBreakdown: [
        { stars: 5, percentage: 0 },
        { stars: 4, percentage: 0 },
        { stars: 3, percentage: 0 },
        { stars: 2, percentage: 0 },
        { stars: 1, percentage: 0 },
      ],
      reviews: [],
    };
  },

  async getCategories() {
    const { data } = await apiClient.get<{ items: PublicCategoryItem[] }>(
      "/categories"
    );
    return data.items;
  },

  async getCourses(params: CoursesQueryParams = {}) {
    const { data } = await apiClient.get<CoursesListResponse>("/courses", {
      params,
    });
    return data;
  },

  async getEducatorCourses() {
    const { data } = await apiClient.get<{ items: ServerCourseDoc[] }>(
      "/courses/educator/my-courses"
    );
    return data.items;
  },

  async getCourseBySlug(slug: string): Promise<CourseDetailsData> {
    const { data } = await apiClient.get<{
      course: ServerCourseDoc & {
        language?: string;
        highlights?: string[];
        requirements?: string[];
        targetAudience?: string[];
        instructor?: ServerCourseDoc["instructor"] & { bio?: string };
      };
      sections: { _id: string; title: string; order: number }[];
      lessons: {
        _id: string;
        section: string;
        title: string;
        type?: "video" | "article" | "quiz";
        content?: string;
        durationSeconds?: number;
        isPreview?: boolean;
      }[];
      isEnrolled: boolean;
    }>(`/courses/${encodeURIComponent(slug)}`);

    const card = mapServerCourseToCardItem(data.course);
    const lessonsBySection = new Map<string, typeof data.lessons>();
    for (const lesson of data.lessons) {
      const key = String(lesson.section);
      const list = lessonsBySection.get(key) ?? [];
      list.push(lesson);
      lessonsBySection.set(key, list);
    }

    const curriculum = data.sections.map((section) => {
      const secLessons = lessonsBySection.get(String(section._id)) ?? [];
      return {
        id: section._id,
        title: section.title,
        lessonsCount: secLessons.length,
        lessons: secLessons.map((lesson) => ({
          id: lesson._id,
          title: lesson.title,
          type: lesson.type ?? "video",
          ...(lesson.content ? { content: lesson.content } : {}),
          duration: formatDurationSeconds(lesson.durationSeconds ?? 0),
          isPreview: Boolean(lesson.isPreview),
        })),
      };
    });

    const updatedDate = data.course.updatedAt
      ? new Date(data.course.updatedAt).toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        })
      : "Recently updated";

    return {
      ...card,
      enrollment: data.isEnrolled
        ? { status: "in_progress", progressPercent: 0 }
        : undefined,
      shortDescription:
        data.course.subtitle ||
        data.course.description?.slice(0, 160) ||
        "Practical, project-based course.",
      aboutDescription: data.course.description || "",
      originalPrice: card.price,
      discountPercent: 0,
      lessonsCount: data.course.lessonsCount ?? data.lessons.length,
      language: data.course.language || "English",
      lastUpdated: updatedDate,
      highlights: data.course.highlights ?? [],
      requirements: data.course.requirements ?? [],
      targetAudience: data.course.targetAudience ?? [],
      curriculum,
      instructorBio:
        data.course.instructor?.bio ??
        "Experienced industry educator sharing hands-on curriculum.",
      instructorRole: "Course Instructor",
      instructorRating: card.rating,
      instructorReviewsLabel: `${card.reviewCountLabel} Reviews`,
      instructorStudentsLabel: `${card.studentsLabel} Students`,
      ratingBreakdown: [
        { stars: 5, percentage: 0 },
        { stars: 4, percentage: 0 },
        { stars: 3, percentage: 0 },
        { stars: 2, percentage: 0 },
        { stars: 1, percentage: 0 },
      ],
      reviews: [],
      relatedCourses: [],
    };
  },

  async getEnrolledCourses(): Promise<EnrolledCourseItem[]> {
    const { data } = await apiClient.get<{
      items: {
        enrollmentId: string;
        status: string;
        enrolledAt: string;
        progressPercent: number;
        course: ServerCourseDoc | null;
      }[];
    }>("/enrollments/my-courses");

    return data.items
      .filter((item): item is typeof item & { course: ServerCourseDoc } =>
        Boolean(item.course)
      )
      .map((item) => {
        const doc = item.course;
        const pct = Math.min(100, Math.max(0, Math.round(item.progressPercent ?? 0)));
        const totalLessons = doc.lessonsCount ?? 0;
        const completedLessons = Math.round((pct / 100) * totalLessons);
        const instructorName = doc.instructor?.name ?? "LMS Instructor";
        return {
          id: doc._id,
          slug: doc.slug,
          title: doc.title,
          thumbnailUrl:
            doc.thumbnailUrl ||
            "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
          instructorName,
          instructorAvatarUrl:
            doc.instructor?.avatarUrl ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(instructorName)}&background=6D28D9&color=fff`,
          progressPercent: pct,
          completedLessons,
          totalLessons,
          durationLabel: formatDurationSeconds(doc.durationSeconds ?? 0),
          status:
            pct >= 100
              ? "Completed"
              : pct > 0
                ? "In Progress"
                : "Not Started",
          lastAccessedLabel: new Date(item.enrolledAt).toLocaleDateString(
            "en-US",
            { month: "short", day: "numeric", year: "numeric" }
          ),
          nextLessonTitle:
            pct >= 100 ? "Course Completed" : "Continue next lesson",
        };
      });
  },

  async getCertificates(): Promise<StudentCertificateItem[]> {
    const { data } = await apiClient.get<{
      items: {
        _id: string;
        certificateCode?: string;
        issuedAt?: string;
        course?: {
          title?: string;
          slug?: string;
          instructor?: { name?: string };
        };
      }[];
    }>("/certificates");

    return data.items.map((cert) => {
      const instructorName = cert.course?.instructor?.name ?? "LMS Instructor";
      const code = cert.certificateCode ?? cert._id;
      return {
        id: cert._id,
        courseTitle: cert.course?.title ?? "Completed Course",
        instructorName,
        instructorAvatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(instructorName)}&background=6D28D9&color=fff`,
        issuedDate: cert.issuedAt
          ? new Date(cert.issuedAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "Recently issued",
        credentialId: code,
        verified: true,
      };
    });
  },

  async getCertificateById(id: string): Promise<StudentCertificateItem> {
    const { data } = await apiClient.get<{
      _id: string;
      certificateCode?: string;
      issuedAt?: string;
      student?: { name?: string };
      course?: {
        title?: string;
        durationSeconds?: number;
        instructor?: { name?: string };
      };
    }>(`/certificates/${encodeURIComponent(id)}`);

    const instructorName = data.course?.instructor?.name ?? "LMS Instructor";
    const code = data.certificateCode ?? data._id;
    return {
      id: data._id,
      courseTitle: data.course?.title ?? "Completed Course",
      instructorName,
      instructorAvatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(instructorName)}&background=6D28D9&color=fff`,
      issuedDate: data.issuedAt
        ? new Date(data.issuedAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "Recently issued",
      credentialId: code,
      verified: true,
      studentName: data.student?.name ?? "Student",
    };
  },

  async getNotifications(): Promise<StudentNotificationItem[]> {
    const { data } = await apiClient.get<{
      items: {
        _id: string;
        type?: string;
        title?: string;
        message?: string;
        actionHref?: string;
        read?: boolean;
        createdAt?: string;
      }[];
    }>("/notifications");

    return data.items.map((n) => ({
      id: n._id,
      category:
        n.type === "message"
          ? "messages"
          : n.type === "course"
            ? "updates"
            : "system",
      title: n.title ?? "Notification",
      message: n.message ?? "",
      actionLabel: "View",
      actionHref: n.actionHref ?? "/student",
      timeAgo: n.createdAt
        ? new Date(n.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })
        : "Just now",
      unread: !n.read,
    }));
  },

  async markAllNotificationsRead() {
    const { data } = await apiClient.patch<{ updated: number }>(
      "/notifications/read-all"
    );
    return data;
  },

  async enrollFreeCourse(courseId: string) {
    const { data } = await apiClient.post<{ enrolled: boolean }>(
      `/enrollments/free`,
      { courseId }
    );
    return data;
  },

  async getCourseProgress(courseId: string) {
    const { data } = await apiClient.get<{
      completedLessonIds: string[];
      lastLessonId: string | null;
      progressPercent: number;
    }>(`/progress/${encodeURIComponent(courseId)}`);
    return data;
  },

  async updateLessonProgress(payload: UpdateLessonProgressPayload) {
    const { data } = await apiClient.post<{
      progressPercent: number;
      certificateId?: string;
    }>("/progress", payload);
    return data;
  },

  async createCourse(payload: CreateCoursePayload) {
    const { data } = await apiClient.post<{
      id?: string;
      _id?: string;
      slug?: string;
      course?: { _id?: string; id?: string; slug?: string };
    }>("/courses", payload);
    return {
      id: data.course?._id ?? data.course?.id ?? data._id ?? data.id ?? "",
      slug: data.course?.slug ?? data.slug ?? "",
    };
  },

  async updateCourse(courseId: string, payload: Partial<CreateCoursePayload>) {
    const { data } = await apiClient.patch<{ id: string; slug: string }>(
      `/courses/${encodeURIComponent(courseId)}`,
      payload
    );
    return data;
  },

  async submitCourseForReview(courseId: string) {
    const { data } = await apiClient.patch<{ status: string }>(
      `/courses/${encodeURIComponent(courseId)}/submit`
    );
    return data;
  },

  async createSection(payload: {
    courseId: string;
    title: string;
    order?: number;
  }) {
    const { data } = await apiClient.post<{ _id: string; title: string }>(
      "/lessons/sections",
      payload
    );
    return data;
  },

  async updateSection(sectionId: string, payload: { title: string }) {
    const { data } = await apiClient.patch<{ _id: string; title: string }>(
      `/lessons/sections/${encodeURIComponent(sectionId)}`,
      payload
    );
    return data;
  },

  async deleteSection(sectionId: string) {
    const { data } = await apiClient.delete<{ deleted: boolean }>(
      `/lessons/sections/${encodeURIComponent(sectionId)}`
    );
    return data;
  },

  async createLesson(payload: {
    courseId: string;
    sectionId: string;
    title: string;
    type?: "video" | "article" | "quiz";
    description?: string;
    content?: string;
    durationSeconds?: number;
    isPreview?: boolean;
    videoUrl?: string;
    videoFileId?: string;
  }) {
    const { data } = await apiClient.post<{ _id: string; title: string }>(
      "/lessons",
      payload
    );
    return data;
  },

  async deleteLesson(lessonId: string) {
    const { data } = await apiClient.delete<{ deleted: boolean }>(
      `/lessons/${encodeURIComponent(lessonId)}`
    );
    return data;
  },

  async addReview(courseId: string, payload: CreateReviewPayload) {
    const { data } = await apiClient.post(
      `/courses/${encodeURIComponent(courseId)}/reviews`,
      payload
    );
    return data;
  },

  async getLessonQuiz(lessonId: string) {
    const { data } = await apiClient.get<LessonQuizResponse>(
      `/lessons/${encodeURIComponent(lessonId)}/quiz`
    );
    return data;
  },

  async submitLessonQuiz(lessonId: string, answers: number[]) {
    const { data } = await apiClient.post<SubmitQuizResponse>(
      `/lessons/${encodeURIComponent(lessonId)}/quiz/submit`,
      { answers }
    );
    return data;
  },

  async upsertLessonQuiz(
    lessonId: string,
    payload: {
      passingScorePercent: number;
      questions: {
        prompt: string;
        options: string[];
        correctOptionIndex: number;
        explanation?: string;
      }[];
    }
  ) {
    const { data } = await apiClient.put(
      `/lessons/${encodeURIComponent(lessonId)}/quiz`,
      payload
    );
    return data;
  },

  async getEducatorAnalytics() {
    const { data } = await apiClient.get<{
      stats: {
        totalCourses: number;
        totalStudents: number;
        totalEarnings: number;
        averageRating: number;
      };
      topCourses: ServerCourseDoc[];
    }>("/analytics/educator");
    return data;
  },

  async getEducatorStudents() {
    const { data } = await apiClient.get<{
      items: {
        enrollmentId: string;
        student: {
          _id: string;
          name: string;
          email: string;
          avatarUrl?: string;
        } | null;
        course: { _id: string; title: string; slug: string } | null;
        status: string;
        enrolledAt: string;
        progressPercent: number;
      }[];
    }>("/analytics/educator/students");
    return data.items;
  },

  async getMessages() {
    const { data } = await apiClient.get<{
      items: {
        _id: string;
        sender: { _id: string; name: string; avatarUrl?: string; role: string } | null;
        recipient: { _id: string; name: string; avatarUrl?: string; role: string } | null;
        course?: { _id: string; title: string; slug: string } | null;
        body: string;
        createdAt: string;
      }[];
    }>("/messages");
    return data.items;
  },

  async sendMessage(payload: {
    recipientId: string;
    courseId?: string;
    body: string;
  }) {
    const { data } = await apiClient.post("/messages", payload);
    return data;
  },
};
