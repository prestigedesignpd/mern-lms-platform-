import type { StudentNotificationItem } from "@/types/student.types";

export interface EducatorStatItem {
  id: string;
  label: string;
  value: string;
  icon: "courses" | "students" | "earnings" | "rating";
}

export interface EnrollmentPoint {
  label: string;
  students: number;
}

export interface EducatorCourseSummary {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  description: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  language?: string;
  price: number;
  tags: string[];
  highlights?: string[];
  requirements?: string[];
  targetAudience?: string[];
  featured: boolean;
  allowReviews: boolean;
  thumbnailUrl: string;
  studentsCount: number;
  lessonsCount: number;
  durationLabel: string;
  status: "Published" | "Draft";
  revenue: number;
}

export interface EducatorStudentRow {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  coursesEnrolled: number;
  progressPercent: number;
  joinDate: string;
  status: "Active" | "Inactive";
}

export interface EducatorLessonRow {
  id: string;
  order: number;
  title: string;
  duration: string;
  type: "Video" | "Document" | "Quiz";
  status: "Published" | "Draft";
  thumbnailUrl: string;
}

export interface EducatorCurriculumModule {
  id: string;
  number: number;
  title: string;
  totalDuration: string;
  lessons: {
    id: string;
    code: string;
    title: string;
    duration: string;
    type: "Video" | "Document" | "Quiz";
  }[];
}

export interface EducatorActivityItem {
  id: string;
  title: string;
  timeAgo: string;
}

export interface EducatorMessageBubble {
  id: string;
  sender: "student" | "educator";
  text: string;
  time: string;
}

export interface EducatorConversation {
  id: string;
  studentName: string;
  studentAvatarUrl: string;
  activeNow: boolean;
  lastMessagePreview: string;
  timeAgo: string;
  unreadCount: number;
  starred: boolean;
  messages: EducatorMessageBubble[];
}

export interface EducatorWithdrawalRow {
  id: string;
  reference: string;
  date: string;
  amount: number;
  method: "Bank Transfer" | "Paystack Payout";
  status: "Completed" | "Pending";
}

export interface EducatorSaleRow {
  id: string;
  reference: string;
  date: string;
  courseTitle: string;
  thumbnailUrl: string;
  amount: number;
  status: "Completed";
}

export interface EducatorDashboardData {
  educator: {
    name: string;
    email: string;
    roleLabel: string;
    avatarUrl: string;
  };
  stats: EducatorStatItem[];
  enrollmentSeries: {
    "7d": EnrollmentPoint[];
    "30d": EnrollmentPoint[];
    "90d": EnrollmentPoint[];
  };
  courses: EducatorCourseSummary[];
  students: EducatorStudentRow[];
  curriculumModules: EducatorCurriculumModule[];
  lessons: EducatorLessonRow[];
  recentActivity: EducatorActivityItem[];
  conversations: EducatorConversation[];
  withdrawals: EducatorWithdrawalRow[];
  salesTransactions: EducatorSaleRow[];
  notifications: StudentNotificationItem[];
  unreadMessagesCount: number;
}
