export type CategoryTone =
  | "programming"
  | "design"
  | "business"
  | "marketing"
  | "data-science"
  | "personal-development"
  | "cloud-devops"
  | "ai-ml";

export interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  tone: CategoryTone;
  courseCount?: number;
}

export type CourseBadgeVariant = "bestseller" | "new" | "popular" | "top-rated";

export interface CourseCardItem {
  id: string;
  slug: string;
  title: string;
  category: CategoryTone;
  level: "Beginner" | "Intermediate" | "Advanced";
  thumbnailUrl: string;
  badge?: {
    label: string;
    variant: CourseBadgeVariant;
  };
  instructor: {
    id: string;
    name: string;
    avatarUrl: string;
  };
  rating: number;
  reviewCountLabel: string;
  durationLabel: string;
  studentsLabel: string;
  price: number;
  currency?: string;
  enrollment?: {
    status: "not_enrolled" | "in_progress" | "completed";
    progressPercent?: number;
    certificateId?: string;
  };
}

export interface InstructorCardItem {
  id: string;
  slug: string;
  name: string;
  role: string;
  specialty: string;
  specializationGroup?: string;
  experienceYears?: number;
  coursesCount: number;
  avatarUrl: string;
  rating: number;
  studentsLabel: string;
}

export interface InstructorProfileData extends InstructorCardItem {
  bio: string;
  about: string;
  location: string;
  website: string;
  email: string;
  reviewsCountLabel: string;
  specializations: string[];
  courses: CourseCardItem[];
  ratingBreakdown: RatingBreakdownItem[];
  reviews: CourseReviewItem[];
}

export interface ValuePropItem {
  id: string;
  icon: "play" | "laptop" | "shield" | "headphones";
  title: string;
  description: string;
}

export interface HeroSectionData {
  pillText: string;
  headlinePrefix: string;
  headlineHighlight: string;
  subtitle: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  learnersCountLabel: string;
  learnerAvatars: string[];
}

export interface PlatformStatItem {
  id: string;
  value: string;
  label: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  courseTitle: string;
  avatarUrl: string;
  rating: number;
  quote: string;
}

export interface CourseLessonItem {
  id: string;
  title: string;
  type?: "video" | "article" | "quiz";
  duration: string;
  content?: string;
  isPreview?: boolean;
}

export interface CourseCurriculumSection {
  id: string;
  title: string;
  lessonsCount: number;
  lessons: CourseLessonItem[];
}

export interface CourseReviewItem {
  id: string;
  authorName: string;
  avatarUrl: string;
  rating: number;
  dateLabel: string;
  comment: string;
}

export interface RatingBreakdownItem {
  stars: number;
  percentage: number;
}

export interface CourseDetailsData extends CourseCardItem {
  shortDescription: string;
  aboutDescription: string;
  originalPrice: number;
  discountPercent: number;
  lessonsCount: number;
  language: string;
  lastUpdated: string;
  highlights: string[];
  requirements: string[];
  targetAudience: string[];
  curriculum: CourseCurriculumSection[];
  instructorBio: string;
  instructorRole: string;
  instructorRating: number;
  instructorReviewsLabel: string;
  instructorStudentsLabel: string;
  ratingBreakdown: RatingBreakdownItem[];
  reviews: CourseReviewItem[];
  relatedCourses: CourseCardItem[];
}

export interface HomePageData {
  hero: HeroSectionData;
  stats: PlatformStatItem[];
  categories: CategoryItem[];
  popularCourses: CourseCardItem[];
  whyChoose: {
    title: string;
    subtitle: string;
    ctaLabel: string;
    ctaHref: string;
    items: ValuePropItem[];
  };
  topInstructors: InstructorCardItem[];
  testimonials: TestimonialItem[];
  ctaBanner: {
    title: string;
    subtitle: string;
    buttonLabel: string;
    buttonHref: string;
  };
}
