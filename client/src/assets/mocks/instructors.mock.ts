import avatarJane from "@/assets/images/avatar-jane.svg";
import avatarJohn from "@/assets/images/avatar-john.svg";
import avatarMike from "@/assets/images/avatar-mike.svg";
import avatarSarah from "@/assets/images/avatar-sarah.svg";
import { HOME_MOCK_DATA } from "@/assets/mocks/home.mock";
import type {
  InstructorCardItem,
  InstructorProfileData,
} from "@/types/public.types";

/**
 * Isolated mock instructors catalog & profile resolver.
 * Replace with GET /api/v1/instructors and GET /api/v1/instructors/:slug.
 */
export const ALL_INSTRUCTORS_MOCK: InstructorCardItem[] = [
  ...HOME_MOCK_DATA.topInstructors.map((inst, index) => ({
    ...inst,
    specializationGroup:
      index === 0
        ? "Web Development"
        : index === 1
          ? "Design"
          : index === 2
            ? "Data Science"
            : "Marketing",
    experienceYears: 8 - index,
  })),
  {
    id: "inst-david",
    slug: "david-kim",
    name: "David Kim",
    role: "Full Stack Architect",
    specialty: "TypeScript, Next.js & GraphQL",
    specializationGroup: "Web Development",
    experienceYears: 9,
    coursesCount: 10,
    avatarUrl: avatarJohn,
    rating: 4.8,
    studentsLabel: "28K+ students",
  },
  {
    id: "inst-emily",
    slug: "emily-davis",
    name: "Emily Davis",
    role: "Brand & Product Strategist",
    specialty: "Growth, Content & Positioning",
    specializationGroup: "Marketing",
    experienceYears: 6,
    coursesCount: 7,
    avatarUrl: avatarSarah,
    rating: 4.8,
    studentsLabel: "26K+ students",
  },
  {
    id: "inst-daniel",
    slug: "daniel-brown",
    name: "Daniel Brown",
    role: "AI & ML Engineer",
    specialty: "PyTorch, LLMs & RAG Systems",
    specializationGroup: "AI & ML",
    experienceYears: 7,
    coursesCount: 9,
    avatarUrl: avatarMike,
    rating: 4.9,
    studentsLabel: "24K+ students",
  },
  {
    id: "inst-sophia",
    slug: "sophia-green",
    name: "Sophia Green",
    role: "Product & Agile Lead",
    specialty: "Product Strategy & Roadmaps",
    specializationGroup: "Business",
    experienceYears: 10,
    coursesCount: 6,
    avatarUrl: avatarJane,
    rating: 4.7,
    studentsLabel: "22K+ students",
  },
  {
    id: "inst-james",
    slug: "james-wilson",
    name: "James Wilson",
    role: "Cloud & DevOps Lead",
    specialty: "Docker, Kubernetes & CI/CD",
    specializationGroup: "Cloud & DevOps",
    experienceYears: 11,
    coursesCount: 8,
    avatarUrl: avatarJohn,
    rating: 4.8,
    studentsLabel: "20K+ students",
  },
  {
    id: "inst-amara",
    slug: "amara-okafor",
    name: "Amara Okafor",
    role: "UX Research Director",
    specialty: "Accessibility & User Testing",
    specializationGroup: "Design",
    experienceYears: 8,
    coursesCount: 5,
    avatarUrl: avatarSarah,
    rating: 4.9,
    studentsLabel: "18K+ students",
  },
];

export const INSTRUCTOR_SPECIALIZATIONS = [
  "Web Development",
  "Design",
  "Data Science",
  "Marketing",
  "AI & ML",
  "Business",
  "Cloud & DevOps",
] as const;

export function getInstructorBySlug(
  slug: string | undefined
): InstructorProfileData | null {
  const base = slug
    ? ALL_INSTRUCTORS_MOCK.find((inst) => inst.slug === slug)
    : ALL_INSTRUCTORS_MOCK[0];

  if (!base) {
    return null;
  }

  const authoredCourses = HOME_MOCK_DATA.popularCourses.filter(
    (course) =>
      course.instructor.name.toLowerCase() === base.name.toLowerCase()
  );

  const courses =
    authoredCourses.length > 0
      ? authoredCourses.slice(0, 4)
      : HOME_MOCK_DATA.popularCourses.slice(0, 4);

  return {
    ...base,
    bio: `${base.name} is a ${base.role} with ${
      base.experienceYears ?? 8
    }+ years of industry experience building and teaching modern digital products.`,
    about: `${base.name} has mentored tens of thousands of learners worldwide across ${base.specialty}. Prior to teaching full-time, they led engineering and product initiatives for high-growth teams, focusing on practical, project-driven education.`,
    location: "New York, USA",
    website: `https://lms.example.com/instructors/${base.slug}`,
    email: `${base.slug.replace(/-/g, ".")}@lms.example.com`,
    reviewsCountLabel: "12.5K reviews",
    specializations: base.specialty.split(/[,&]/).map((s) => s.trim()),
    courses,
    ratingBreakdown: [
      { stars: 5, percentage: 85 },
      { stars: 4, percentage: 10 },
      { stars: 3, percentage: 3 },
      { stars: 2, percentage: 1 },
      { stars: 1, percentage: 1 },
    ],
    reviews: [
      {
        id: "irev-1",
        authorName: "Michael Smith",
        avatarUrl: avatarMike,
        rating: 5,
        dateLabel: "2 weeks ago",
        comment: "Excellent course! Very easy to follow.",
      },
      {
        id: "irev-2",
        authorName: "Sarah Johnson",
        avatarUrl: avatarSarah,
        rating: 5,
        dateLabel: "1 month ago",
        comment: "Helped me land a better job.",
      },
      {
        id: "irev-3",
        authorName: "David Kim",
        avatarUrl: avatarJohn,
        rating: 5,
        dateLabel: "2 months ago",
        comment: "Perfect for beginners and clear real-world examples!",
      },
    ],
  };
}
