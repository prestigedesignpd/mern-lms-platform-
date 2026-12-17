export interface AdminOverviewStats {
  totalUsers: number;
  totalCourses: number;
  totalEarnings: number;
  averageRating: number;
  usersDelta?: string;
  coursesDelta?: string;
  earningsDelta?: string;
  ratingDelta?: string;
}

export interface AdminGrowthPoint {
  label: string;
  users: number;
  courses: number;
}

export interface AdminUserDistributionItem {
  name: "Students" | "Educators" | "Admins";
  count: number;
  percentage: number;
}

export interface AdminActivityItem {
  id: string;
  title: string;
  description: string;
  timeAgo: string;
}

export interface AdminTopCourseItem {
  id: string;
  slug: string;
  title: string;
  instructorName: string;
  thumbnailUrl?: string;
  studentsCount: number;
  completionRate: number;
}

export interface AdminDashboardOverviewResponse {
  stats: AdminOverviewStats;
  growthSeries: AdminGrowthPoint[];
  userDistribution: AdminUserDistributionItem[];
  recentActivities: AdminActivityItem[];
  topCourses: AdminTopCourseItem[];
}

export interface AdminUserSummary {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: "student" | "educator" | "admin";
  status: "active" | "suspended";
  joinedAt: string;
  lastLoginAt: string;
}

export interface AdminUsersListResponse {
  items: AdminUserSummary[];
  total: number;
  page: number;
  totalPages: number;
  counts: {
    all: number;
    students: number;
    educators: number;
    admins: number;
  };
}

export interface AdminUserDetailsResponse extends AdminUserSummary {
  phone?: string;
  location?: string;
  bio?: string;
  enrolledCoursesCount: number;
  completedCoursesCount: number;
  learningHours: number;
  averageRating: number;
  interests: string[];
  specializations: string[];
  enrolledCourses: {
    id: string;
    title: string;
    instructorName: string;
    progressPercent: number;
  }[];
  recentActivity: AdminActivityItem[];
}

export interface AdminCourseRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  thumbnailUrl?: string;
  instructorName: string;
  category: string;
  studentsCount: number;
  rating: number;
  price: number;
  status: "published" | "draft" | "pending" | "rejected";
  submittedAt?: string;
}

export interface AdminCoursesListResponse {
  items: AdminCourseRow[];
  total: number;
  page: number;
  totalPages: number;
  stats: {
    totalCourses: number;
    totalStudents: number;
    averageRating: number;
    completionRate: number;
  };
}

export interface AdminApprovalsListResponse {
  items: AdminCourseRow[];
  total: number;
  page: number;
  totalPages: number;
  stats: {
    pending: number;
    approved: number;
    rejected: number;
    approvalRate: number;
  };
}

export interface AdminCategoryRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  coursesCount: number;
  status: "active" | "inactive";
  createdAt: string;
}

export interface AdminCategoriesListResponse {
  items: AdminCategoryRow[];
  total: number;
  page: number;
  totalPages: number;
  stats: {
    totalCategories: number;
    totalCourses: number;
    totalEnrollments: number;
    averageRating: number;
  };
}

export interface AdminWithdrawalRow {
  id: string;
  reference: string;
  educatorName: string;
  educatorEmail: string;
  amount: number;
  method: string;
  status: "pending" | "processing" | "completed" | "rejected";
  requestedAt: string;
}

export interface AdminWithdrawalsListResponse {
  items: AdminWithdrawalRow[];
  total: number;
  page: number;
  totalPages: number;
  stats: {
    totalWithdrawalsAmount: number;
    pendingCount: number;
    completedCount: number;
    rejectedCount: number;
  };
}

export interface AdminTransactionRow {
  id: string;
  reference: string;
  type: "sale" | "withdrawal" | "refund" | "other";
  userName: string;
  userEmail: string;
  amount: number;
  status: "completed" | "processing" | "pending";
  date: string;
  paymentMethod: string;
}

export interface AdminTransactionsListResponse {
  items: AdminTransactionRow[];
  total: number;
  page: number;
  totalPages: number;
  stats: {
    totalRevenue: number;
    totalSales: number;
    totalWithdrawals: number;
    netBalance: number;
  };
}

export interface AdminNotificationRow {
  id: string;
  category: "system" | "user_activity" | "financial";
  title: string;
  message: string;
  timeAgo: string;
  unread: boolean;
}

export interface AdminNotificationsListResponse {
  items: AdminNotificationRow[];
  total: number;
  page: number;
  totalPages: number;
  stats: {
    unread: number;
    total: number;
    thisWeek: number;
    thisMonth: number;
  };
}

export interface AdminPlatformSettings {
  general: {
    platformName: string;
    supportEmail: string;
    tagline: string;
    defaultCurrency: "NGN" | "USD" | "EUR" | "GBP";
    defaultLanguage: string;
    maintenanceMode: boolean;
  };
  payments: {
    commissionRatePercent: number;
    minimumWithdrawalAmount: number;
    payoutSchedule: "instant" | "weekly" | "biweekly" | "monthly";
    paystackMode: "test" | "live";
    autoApproveVerifiedPayouts: boolean;
  };
  policies: {
    allowStudentRegistration: boolean;
    autoApproveEducators: boolean;
    requireCourseReview: boolean;
    allowFreeEnrollment: boolean;
    maxUploadSizeMb: number;
  };
  security: {
    enforceAdmin2FA: boolean;
    alertOnNewWithdrawal: boolean;
    alertOnCourseSubmission: boolean;
    sendDailyDigest: boolean;
    sessionTimeoutMinutes: number;
  };
  updatedAt: string;
}

export interface AdminReportRevenuePoint {
  label: string;
  grossRevenue: number;
  payouts: number;
  netRevenue: number;
  enrollments: number;
  refunds: number;
}

export interface AdminReportCategoryMetric {
  category: string;
  revenue: number;
  enrollments: number;
}

export interface AdminReportsResponse {
  timeframe: "7d" | "30d" | "90d" | "1y";
  stats: {
    totalRevenue: number;
    revenueDelta: string;
    netMargin: number;
    marginDelta: string;
    newEnrollments: number;
    enrollmentsDelta: string;
    refundRatePercent: number;
    refundDelta: string;
  };
  revenueSeries: AdminReportRevenuePoint[];
  categoryMetrics: AdminReportCategoryMetric[];
}
