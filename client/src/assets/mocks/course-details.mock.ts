import avatarJane from "@/assets/images/avatar-jane.svg";
import avatarMike from "@/assets/images/avatar-mike.svg";
import avatarSarah from "@/assets/images/avatar-sarah.svg";
import { HOME_MOCK_DATA } from "@/assets/mocks/home.mock";
import type { CourseDetailsData } from "@/types/public.types";

/**
 * Isolated mock details resolver for /courses/:slug.
 * Replace with GET /api/v1/courses/:slug via TanStack Query when backend is live.
 */
export function getCourseDetailsBySlug(
  slug: string | undefined
): CourseDetailsData | null {
  const baseCourse = slug
    ? HOME_MOCK_DATA.popularCourses.find((c) => c.slug === slug)
    : HOME_MOCK_DATA.popularCourses[0];

  if (!baseCourse) {
    return null;
  }

  const instructorProfile = HOME_MOCK_DATA.topInstructors.find(
    (inst) => inst.id === baseCourse.instructor.id
  );

  const originalPrice = Number((baseCourse.price * 1.65).toFixed(2));
  const discountPercent = Math.round(
    ((originalPrice - baseCourse.price) / originalPrice) * 100
  );

  const relatedCourses = HOME_MOCK_DATA.popularCourses
    .filter((c) => c.id !== baseCourse.id)
    .sort((a, b) =>
      a.category === baseCourse.category && b.category !== baseCourse.category
        ? -1
        : 1
    )
    .slice(0, 4);

  return {
    ...baseCourse,
    shortDescription:
      "Build modern, production-ready projects from scratch with step-by-step guidance, practical exercises, and real-world workflows.",
    aboutDescription: `Master ${baseCourse.title} through structured video lessons, hands-on coding/design exercises, and portfolio-ready capstone projects. Every module is crafted to move you from core fundamentals to confident real-world execution.`,
    originalPrice,
    discountPercent,
    lessonsCount: 24,
    language: "English",
    lastUpdated: "December 2026",
    highlights: [
      "Build real-world, portfolio-ready projects",
      "Master industry-standard workflows & best practices",
      "Downloadable resources, templates & starter kits",
      "Lifetime access with all future curriculum updates",
      `${baseCourse.level}-friendly structured pacing`,
      "Verified certificate of completion included",
    ],
    requirements: [
      "A computer (Windows, macOS, or Linux) with internet access",
      baseCourse.level === "Beginner"
        ? "No prior experience required — we start from the basics"
        : "Basic familiarity with core concepts in this track",
    ],
    targetAudience: [
      "Learners looking to build practical, job-ready skills",
      "Professionals transitioning into a new technical or creative role",
      "Builders who prefer hands-on projects over dry theory",
    ],
    curriculum: [
      {
        id: "sec-1",
        title: "Getting Started",
        lessonsCount: 4,
        lessons: [
          {
            id: "les-1",
            title: "Course Overview & Learning Roadmap",
            duration: "08:20",
            isPreview: true,
          },
          {
            id: "les-2",
            title: "Environment Setup & Essential Tooling",
            duration: "14:15",
            isPreview: true,
          },
          {
            id: "les-3",
            title: "Core Architecture & Mental Models",
            duration: "18:40",
          },
          {
            id: "les-4",
            title: "Your First Guided Exercise",
            duration: "22:10",
          },
        ],
      },
      {
        id: "sec-2",
        title: "Core Foundations & Best Practices",
        lessonsCount: 6,
        lessons: [
          {
            id: "les-5",
            title: "Building Blocks & Clean Structure",
            duration: "19:30",
          },
          {
            id: "les-6",
            title: "Working with Real Data & Validation",
            duration: "24:05",
          },
          {
            id: "les-7",
            title: "Reusable Patterns & Modularity",
            duration: "21:15",
          },
        ],
      },
      {
        id: "sec-3",
        title: "Intermediate Workflows & Optimization",
        lessonsCount: 6,
        lessons: [
          {
            id: "les-8",
            title: "Performance Tuning & Debugging",
            duration: "26:40",
          },
          {
            id: "les-9",
            title: "Testing & Quality Assurance",
            duration: "23:10",
          },
        ],
      },
      {
        id: "sec-4",
        title: "Building Real Projects",
        lessonsCount: 8,
        lessons: [
          {
            id: "les-10",
            title: "Capstone Project: Planning & Architecture",
            duration: "17:50",
          },
          {
            id: "les-11",
            title: "Capstone Project: Implementation & Polish",
            duration: "34:20",
          },
          {
            id: "les-12",
            title: "Deployment & Portfolio Presentation",
            duration: "15:45",
          },
        ],
      },
    ],
    instructorBio: `${baseCourse.instructor.name} is a ${
      instructorProfile?.role ?? "senior practitioner"
    } with over 8 years of industry experience helping learners master ${
      instructorProfile?.specialty ?? "modern digital skills"
    }.`,
    instructorRole: instructorProfile?.role ?? "Senior Instructor",
    instructorRating: instructorProfile?.rating ?? 4.9,
    instructorReviewsLabel: "(5K reviews)",
    instructorStudentsLabel: instructorProfile?.studentsLabel ?? "50K+ Students",
    ratingBreakdown: [
      { stars: 5, percentage: 78 },
      { stars: 4, percentage: 16 },
      { stars: 3, percentage: 4 },
      { stars: 2, percentage: 1 },
      { stars: 1, percentage: 1 },
    ],
    reviews: [
      {
        id: "rev-1",
        authorName: "Sarah Johnson",
        avatarUrl: avatarSarah,
        rating: 5,
        dateLabel: "2 weeks ago",
        comment:
          "Excellent course! Every concept is explained clearly and the hands-on exercises made it stick.",
      },
      {
        id: "rev-2",
        authorName: "Michael Smith",
        avatarUrl: avatarMike,
        rating: 5,
        dateLabel: "1 month ago",
        comment:
          "Very practical and easy to follow. I applied these workflows directly to my team's project.",
      },
      {
        id: "rev-3",
        authorName: "Emily Davis",
        avatarUrl: avatarJane,
        rating: 5,
        dateLabel: "1 month ago",
        comment:
          "Helped me build a strong portfolio and land a much better role.",
      },
    ],
    relatedCourses,
  };
}
