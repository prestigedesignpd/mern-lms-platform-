export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";
export type CourseStatus = "draft" | "pending" | "published" | "rejected";
export type LessonType = "video" | "article" | "quiz";

export interface CourseFilterQuery {
  search?: string;
  category?: string;
  level?: CourseLevel;
  price?: "all" | "free" | "paid";
  sort?: "popular" | "newest" | "rating" | "price-asc" | "price-desc";
  page: number;
  limit: number;
}
