import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";

import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { EducatorCourseForm } from "@/components/courses/EducatorCourseForm";
import {
  courseService,
  formatDurationSeconds,
} from "@/services/course.service";
import type { EducatorCourseSummary } from "@/types/educator.types";

export function EditCoursePage() {
  const { slug } = useParams<{ slug: string }>();

  const coursesQuery = useQuery({
    queryKey: ["educator-my-courses"],
    queryFn: () => courseService.getEducatorCourses(),
  });

  if (coursesQuery.isLoading) {
    return <LoadingState message="Loading course details..." />;
  }

  const doc = coursesQuery.data?.find((c) => c.slug === slug);
  if (coursesQuery.isError || !doc) {
    return (
      <ErrorState
        description="Course not found or unable to load."
        onRetry={() => coursesQuery.refetch()}
      />
    );
  }

  const initialCourse: EducatorCourseSummary = {
    id: doc._id,
    slug: doc.slug,
    title: doc.title,
    ...(doc.subtitle ? { subtitle: doc.subtitle } : {}),
    description: doc.description ?? doc.subtitle ?? "",
    category: doc.category?._id ?? doc.category?.id ?? "",
    level: doc.level ?? "Beginner",
    ...(doc.language ? { language: doc.language } : {}),
    price: doc.price ?? 0,
    tags: [],
    ...(doc.highlights ? { highlights: doc.highlights } : {}),
    ...(doc.requirements ? { requirements: doc.requirements } : {}),
    ...(doc.targetAudience ? { targetAudience: doc.targetAudience } : {}),
    featured: false,
    allowReviews: true,
    thumbnailUrl: doc.thumbnailUrl ?? "",
    studentsCount: doc.studentsCount ?? 0,
    lessonsCount: doc.lessonsCount ?? 0,
    durationLabel: formatDurationSeconds(doc.durationSeconds ?? 0),
    status: doc.status === "published" ? "Published" : "Draft",
    revenue: 0,
  };

  return <EducatorCourseForm mode="edit" initialCourse={initialCourse} />;
}
