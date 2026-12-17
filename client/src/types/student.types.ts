export interface StudentStatItem {
  id: string;
  label: string;
  value: string;
  delta?: string;
  icon: "courses" | "completed" | "certificates" | "spent";
}

export interface EnrolledCourseItem {
  id: string;
  slug: string;
  title: string;
  thumbnailUrl: string;
  instructorName: string;
  instructorAvatarUrl: string;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  durationLabel: string;
  status: "In Progress" | "Completed" | "Not Started";
  lastAccessedLabel: string;
  nextLessonTitle: string;
  certificateId?: string;
}

export interface WishlistCourseItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "All Levels";
  thumbnailUrl: string;
  instructorName: string;
  instructorAvatarUrl: string;
  lessonsCount: number;
  durationLabel: string;
  itemType: "course" | "bundle";
}

export interface LearningLessonItem {
  id: string;
  number: number;
  title: string;
  type?: "video" | "article" | "quiz";
  duration: string;
  completed: boolean;
  overview: string;
  content?: string;
  resources: { id: string; label: string; size: string }[];
}

export interface LearningModuleItem {
  id: string;
  title: string;
  lessons: LearningLessonItem[];
}

export interface StudentActivityItem {
  id: string;
  icon: "enroll" | "complete" | "view";
  description: string;
  highlight: string;
  timeAgo: string;
}

export interface StudentNotificationItem {
  id: string;
  category: "messages" | "updates" | "system";
  title: string;
  message: string;
  actionLabel: string;
  actionHref: string;
  timeAgo: string;
  unread: boolean;
}

export interface StudentCertificateItem {
  id: string;
  courseTitle: string;
  instructorName: string;
  instructorAvatarUrl: string;
  issuedDate: string;
  credentialId: string;
  verified: boolean;
  studentName?: string;
}

export interface StudentPaymentItem {
  id: string;
  reference: string;
  courseTitle: string;
  thumbnailUrl: string;
  amount: number;
  status: "Completed" | "Refunded";
  date: string;
  time: string;
  method: string;
}

export interface StudentProfileDetails {
  name: string;
  email: string;
  phone: string;
  location: string;
  dateOfBirth: string;
  gender: "Male" | "Female" | "Prefer not to say";
  roleLabel: string;
  avatarUrl: string;
  coursesEnrolledCount: number;
  certificatesEarnedCount: number;
  language: string;
  timezone: string;
  emailNotifications: boolean;
  marketingEmails: boolean;
}

export interface StudentDashboardData {
  student: StudentProfileDetails;
  stats: StudentStatItem[];
  continueLearning: EnrolledCourseItem;
  enrolledCourses: EnrolledCourseItem[];
  wishlistCourses: WishlistCourseItem[];
  recentActivity: StudentActivityItem[];
  achievement: {
    title: string;
    description: string;
    current: number;
    target: number;
  };
  notifications: StudentNotificationItem[];
  certificates: StudentCertificateItem[];
  payments: StudentPaymentItem[];
}
