import avatarJane from "@/assets/images/avatar-jane.svg";
import avatarJohn from "@/assets/images/avatar-john.svg";
import avatarMike from "@/assets/images/avatar-mike.svg";
import avatarSarah from "@/assets/images/avatar-sarah.svg";
import courseDataScience from "@/assets/images/course-data-science.svg";
import courseMarketing from "@/assets/images/course-marketing.svg";
import courseUiux from "@/assets/images/course-uiux.svg";
import courseWebDev from "@/assets/images/course-web-dev.svg";
import type {
  AdminApprovalsListResponse,
  AdminCategoriesListResponse,
  AdminCategoryRow,
  AdminCourseRow,
  AdminCoursesListResponse,
  AdminDashboardOverviewResponse,
  AdminNotificationRow,
  AdminNotificationsListResponse,
  AdminPlatformSettings,
  AdminReportsResponse,
  AdminTransactionRow,
  AdminTransactionsListResponse,
  AdminUserDetailsResponse,
  AdminUserSummary,
  AdminUsersListResponse,
  AdminWithdrawalRow,
  AdminWithdrawalsListResponse,
} from "@/types/admin.types";

/**
 * Isolated mock data for the Admin Portal before backend endpoints are live.
 * Used as a fallback in adminService when /api/v1/admin/* is unavailable.
 */

const OVERVIEW_GROWTH: Record<
  "7d" | "30d" | "90d",
  AdminDashboardOverviewResponse["growthSeries"]
> = {
  "7d": [
    { label: "Mon", users: 6820, courses: 224 },
    { label: "Tue", users: 6910, courses: 228 },
    { label: "Wed", users: 7005, courses: 232 },
    { label: "Thu", users: 7080, courses: 236 },
    { label: "Fri", users: 7140, courses: 241 },
    { label: "Sat", users: 7195, courses: 245 },
    { label: "Sun", users: 7250, courses: 248 },
  ],
  "30d": [
    { label: "Oct 1", users: 2650, courses: 145 },
    { label: "Oct 7", users: 3780, courses: 172 },
    { label: "Oct 14", users: 4820, courses: 196 },
    { label: "Oct 21", users: 5980, courses: 221 },
    { label: "Oct 30", users: 7250, courses: 248 },
  ],
  "90d": [
    { label: "Aug", users: 3420, courses: 132 },
    { label: "Sep", users: 5190, courses: 189 },
    { label: "Oct", users: 7250, courses: 248 },
  ],
};

let mockUsers: AdminUserSummary[] = [
  {
    id: "usr-001",
    name: "John Doe",
    email: "john.doe@email.com",
    avatarUrl: avatarJohn,
    role: "student",
    status: "active",
    joinedAt: "Oct 28, 2025",
    lastLoginAt: "2 hours ago",
  },
  {
    id: "usr-002",
    name: "Sarah Johnson",
    email: "sarah.johnson@email.com",
    avatarUrl: avatarSarah,
    role: "educator",
    status: "active",
    joinedAt: "Oct 27, 2025",
    lastLoginAt: "5 hours ago",
  },
  {
    id: "usr-003",
    name: "Michael Chen",
    email: "michael.chen@email.com",
    avatarUrl: avatarMike,
    role: "student",
    status: "active",
    joinedAt: "Oct 25, 2025",
    lastLoginAt: "1 day ago",
  },
  {
    id: "usr-004",
    name: "Emily Davis",
    email: "emily.davis@email.com",
    avatarUrl: avatarJane,
    role: "educator",
    status: "active",
    joinedAt: "Oct 24, 2025",
    lastLoginAt: "1 day ago",
  },
  {
    id: "usr-005",
    name: "David Wilson",
    email: "david.wilson@email.com",
    avatarUrl: avatarJohn,
    role: "student",
    status: "active",
    joinedAt: "Oct 22, 2025",
    lastLoginAt: "2 days ago",
  },
  {
    id: "usr-006",
    name: "Lisa Anderson",
    email: "lisa.anderson@email.com",
    avatarUrl: avatarSarah,
    role: "admin",
    status: "suspended",
    joinedAt: "Oct 20, 2025",
    lastLoginAt: "3 days ago",
  },
];

let mockCourses: AdminCourseRow[] = [
  {
    id: "crs-001",
    slug: "python-for-beginners",
    title: "Python for Beginners",
    description: "Learn Python from scratch",
    thumbnailUrl: courseDataScience,
    instructorName: "Dr. Smith",
    category: "Programming",
    studentsCount: 2450,
    rating: 4.8,
    price: 49.99,
    status: "published",
    submittedAt: "Oct 15, 2025",
  },
  {
    id: "crs-002",
    slug: "data-science-mastery",
    title: "Data Science Mastery",
    description: "Analyze data like a pro",
    thumbnailUrl: courseDataScience,
    instructorName: "Sarah Johnson",
    category: "Data Science",
    studentsCount: 1890,
    rating: 4.7,
    price: 59.99,
    status: "published",
    submittedAt: "Oct 18, 2025",
  },
  {
    id: "crs-003",
    slug: "web-development-bootcamp",
    title: "Web Development Bootcamp",
    description: "Build modern websites",
    thumbnailUrl: courseWebDev,
    instructorName: "Michael Chen",
    category: "Development",
    studentsCount: 1760,
    rating: 4.9,
    price: 69.99,
    status: "published",
    submittedAt: "Oct 20, 2025",
  },
  {
    id: "crs-004",
    slug: "digital-marketing-101",
    title: "Digital Marketing 101",
    description: "Grow your online presence",
    thumbnailUrl: courseMarketing,
    instructorName: "Emily Davis",
    category: "Marketing",
    studentsCount: 1420,
    rating: 4.6,
    price: 39.99,
    status: "published",
    submittedAt: "Oct 21, 2025",
  },
  {
    id: "crs-005",
    slug: "graphic-design-basics",
    title: "Graphic Design Basics",
    description: "Create stunning visuals",
    thumbnailUrl: courseUiux,
    instructorName: "David Wilson",
    category: "Design",
    studentsCount: 1210,
    rating: 4.7,
    price: 44.99,
    status: "draft",
    submittedAt: "Oct 22, 2025",
  },
  {
    id: "crs-006",
    slug: "advanced-python-programming",
    title: "Advanced Python Programming",
    description: "Master Python with real projects",
    thumbnailUrl: courseWebDev,
    instructorName: "John Smith",
    category: "Programming",
    studentsCount: 0,
    rating: 0,
    price: 49.99,
    status: "pending",
    submittedAt: "Oct 30, 2025 · 2:30 PM",
  },
  {
    id: "crs-007",
    slug: "digital-marketing-strategy",
    title: "Digital Marketing Strategy",
    description: "Grow your online business",
    thumbnailUrl: courseMarketing,
    instructorName: "Sarah Johnson",
    category: "Marketing",
    studentsCount: 0,
    rating: 0,
    price: 39.99,
    status: "pending",
    submittedAt: "Oct 29, 2025 · 5:15 PM",
  },
  {
    id: "crs-008",
    slug: "ui-ux-design-basics",
    title: "UI/UX Design Basics",
    description: "Design amazing interfaces",
    thumbnailUrl: courseUiux,
    instructorName: "Michael Chen",
    category: "Design",
    studentsCount: 0,
    rating: 0,
    price: 29.99,
    status: "pending",
    submittedAt: "Oct 28, 2025 · 1:20 PM",
  },
  {
    id: "crs-009",
    slug: "data-science-with-python",
    title: "Data Science with Python",
    description: "Analyze data like a pro",
    thumbnailUrl: courseDataScience,
    instructorName: "Emily Davis",
    category: "Data Science",
    studentsCount: 0,
    rating: 0,
    price: 59.99,
    status: "rejected",
    submittedAt: "Oct 27, 2025 · 4:45 PM",
  },
];

let mockCategories: AdminCategoryRow[] = [
  {
    id: "cat-001",
    slug: "programming",
    name: "Programming",
    description: "Learn programming languages and development skills.",
    coursesCount: 45,
    status: "active",
    createdAt: "Oct 15, 2025",
  },
  {
    id: "cat-002",
    slug: "design",
    name: "Design",
    description: "Learn design principles and digital design tools.",
    coursesCount: 42,
    status: "active",
    createdAt: "Oct 14, 2025",
  },
  {
    id: "cat-003",
    slug: "business",
    name: "Business",
    description: "Business and entrepreneurship courses.",
    coursesCount: 38,
    status: "active",
    createdAt: "Oct 12, 2025",
  },
  {
    id: "cat-004",
    slug: "marketing",
    name: "Marketing",
    description: "Digital marketing and growth strategies.",
    coursesCount: 36,
    status: "active",
    createdAt: "Oct 10, 2025",
  },
  {
    id: "cat-005",
    slug: "photography",
    name: "Photography",
    description: "Photography and visual arts.",
    coursesCount: 32,
    status: "inactive",
    createdAt: "Oct 08, 2025",
  },
  {
    id: "cat-006",
    slug: "health-fitness",
    name: "Health & Fitness",
    description: "Health, fitness and wellness.",
    coursesCount: 28,
    status: "active",
    createdAt: "Oct 05, 2025",
  },
];

let mockWithdrawals: AdminWithdrawalRow[] = [
  {
    id: "wd-001",
    reference: "WD-001234",
    educatorName: "John Smith",
    educatorEmail: "john@example.com",
    amount: 500,
    method: "Bank Transfer",
    status: "pending",
    requestedAt: "Oct 29, 2025 · 2:30 PM",
  },
  {
    id: "wd-002",
    reference: "WD-001235",
    educatorName: "Sarah Johnson",
    educatorEmail: "sarah@example.com",
    amount: 300,
    method: "PayPal",
    status: "processing",
    requestedAt: "Oct 29, 2025 · 1:45 PM",
  },
  {
    id: "wd-003",
    reference: "WD-001236",
    educatorName: "Michael Chen",
    educatorEmail: "michael@example.com",
    amount: 750,
    method: "Bank Transfer",
    status: "completed",
    requestedAt: "Oct 28, 2025 · 4:20 PM",
  },
  {
    id: "wd-004",
    reference: "WD-001237",
    educatorName: "Emily Davis",
    educatorEmail: "emily@example.com",
    amount: 450,
    method: "PayPal",
    status: "completed",
    requestedAt: "Oct 28, 2025 · 11:30 AM",
  },
  {
    id: "wd-005",
    reference: "WD-001238",
    educatorName: "David Wilson",
    educatorEmail: "david@example.com",
    amount: 600,
    method: "Bank Transfer",
    status: "rejected",
    requestedAt: "Oct 27, 2025 · 3:15 PM",
  },
  {
    id: "wd-006",
    reference: "WD-001239",
    educatorName: "Sophia Brown",
    educatorEmail: "sophia@example.com",
    amount: 400,
    method: "PayPal",
    status: "pending",
    requestedAt: "Oct 27, 2025 · 1:20 PM",
  },
];

const mockTransactions: AdminTransactionRow[] = [
  {
    id: "txn-001",
    reference: "TXN-001234",
    type: "sale",
    userName: "John Smith",
    userEmail: "john@example.com",
    amount: 49.99,
    status: "completed",
    date: "Oct 29, 2025 · 2:30 PM",
    paymentMethod: "Credit Card",
  },
  {
    id: "txn-002",
    reference: "WD-001235",
    type: "withdrawal",
    userName: "Sarah Johnson",
    userEmail: "sarah@example.com",
    amount: -200,
    status: "processing",
    date: "Oct 29, 2025 · 1:45 PM",
    paymentMethod: "PayPal",
  },
  {
    id: "txn-003",
    reference: "TXN-001236",
    type: "sale",
    userName: "Michael Chen",
    userEmail: "michael@example.com",
    amount: 79.99,
    status: "completed",
    date: "Oct 28, 2025 · 4:20 PM",
    paymentMethod: "Paystack Card",
  },
  {
    id: "txn-004",
    reference: "WD-001237",
    type: "withdrawal",
    userName: "Emily Davis",
    userEmail: "emily@example.com",
    amount: -150,
    status: "pending",
    date: "Oct 28, 2025 · 11:30 AM",
    paymentMethod: "Bank Transfer",
  },
  {
    id: "txn-005",
    reference: "RF-001238",
    type: "refund",
    userName: "David Wilson",
    userEmail: "david@example.com",
    amount: -29.99,
    status: "completed",
    date: "Oct 27, 2025 · 3:15 PM",
    paymentMethod: "Credit Card",
  },
  {
    id: "txn-006",
    reference: "TXN-001239",
    type: "sale",
    userName: "Sophia Brown",
    userEmail: "sophia@example.com",
    amount: 59.99,
    status: "completed",
    date: "Oct 27, 2025 · 1:20 PM",
    paymentMethod: "Paystack Card",
  },
];

let mockNotifications: AdminNotificationRow[] = [
  {
    id: "notif-001",
    category: "user_activity",
    title: "New User Registration",
    message: "David Wilson just joined the platform as an educator.",
    timeAgo: "2 min ago",
    unread: true,
  },
  {
    id: "notif-002",
    category: "financial",
    title: "Withdrawal Request",
    message: "Sarah Johnson requested a withdrawal of $300.00.",
    timeAgo: "10 min ago",
    unread: true,
  },
  {
    id: "notif-003",
    category: "user_activity",
    title: "New Course Published",
    message: 'Emily Davis published a new course: "Advanced Python".',
    timeAgo: "1 hour ago",
    unread: false,
  },
  {
    id: "notif-004",
    category: "user_activity",
    title: "New Review",
    message: 'Michael Chen left a 5-star review for "Web Development".',
    timeAgo: "2 hours ago",
    unread: false,
  },
  {
    id: "notif-005",
    category: "financial",
    title: "Monthly Report Ready",
    message: "Your monthly report for October 2025 is now available.",
    timeAgo: "3 hours ago",
    unread: false,
  },
  {
    id: "notif-006",
    category: "system",
    title: "Account Verification",
    message: "John Smith verified their email address.",
    timeAgo: "4 hours ago",
    unread: false,
  },
  {
    id: "notif-007",
    category: "system",
    title: "System Maintenance",
    message: "Platform maintenance is scheduled for tomorrow, Oct 31, 2025.",
    timeAgo: "1 day ago",
    unread: false,
  },
];

export function getMockAdminOverview(
  timeframe: "7d" | "30d" | "90d"
): AdminDashboardOverviewResponse {
  return {
    stats: {
      totalUsers: 12480,
      totalCourses: 248,
      totalEarnings: 24580,
      averageRating: 4.8,
      usersDelta: "↑ 12%",
      coursesDelta: "↑ 8%",
      earningsDelta: "↑ 15%",
      ratingDelta: "↑ 0.2",
    },
    growthSeries: OVERVIEW_GROWTH[timeframe],
    userDistribution: [
      { name: "Students", count: 8986, percentage: 72 },
      { name: "Educators", count: 2246, percentage: 18 },
      { name: "Admins", count: 1248, percentage: 10 },
    ],
    recentActivities: [
      {
        id: "act-1",
        title: "New student registered",
        description: "John Doe joined the platform",
        timeAgo: "2 min ago",
      },
      {
        id: "act-2",
        title: "New course published",
        description: "Python for Data Science",
        timeAgo: "5 min ago",
      },
      {
        id: "act-3",
        title: "Withdrawal request",
        description: "$500.00 by Sarah Johnson",
        timeAgo: "12 min ago",
      },
      {
        id: "act-4",
        title: "New review",
        description: "Great course! Highly recommended.",
        timeAgo: "18 min ago",
      },
    ],
    topCourses: [
      {
        id: "crs-001",
        slug: "python-for-data-science",
        title: "Python for Data Science",
        instructorName: "Dr. Smith",
        thumbnailUrl: courseDataScience,
        studentsCount: 2450,
        completionRate: 95,
      },
      {
        id: "crs-002",
        slug: "digital-marketing-mastery",
        title: "Digital Marketing Mastery",
        instructorName: "Sarah Johnson",
        thumbnailUrl: courseMarketing,
        studentsCount: 1980,
        completionRate: 88,
      },
      {
        id: "crs-003",
        slug: "web-development-bootcamp",
        title: "Web Development Bootcamp",
        instructorName: "Michael Chen",
        thumbnailUrl: courseWebDev,
        studentsCount: 1760,
        completionRate: 82,
      },
    ],
  };
}

export function getMockAdminUsers(params: {
  search?: string;
  role?: string;
  status?: string;
  page?: number;
}): AdminUsersListResponse {
  const search = params.search?.trim().toLowerCase() ?? "";
  const filtered = mockUsers.filter((user) => {
    const matchesSearch =
      !search ||
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search) ||
      user.id.toLowerCase().includes(search);
    const matchesRole = !params.role || params.role === "all" || user.role === params.role;
    const matchesStatus =
      !params.status || params.status === "all" || user.status === params.status;
    return matchesSearch && matchesRole && matchesStatus;
  });

  return {
    items: filtered,
    total: filtered.length,
    page: params.page ?? 1,
    totalPages: 1,
    counts: {
      all: mockUsers.length,
      students: mockUsers.filter((u) => u.role === "student").length,
      educators: mockUsers.filter((u) => u.role === "educator").length,
      admins: mockUsers.filter((u) => u.role === "admin").length,
    },
  };
}

export function getMockAdminUserById(userId: string): AdminUserDetailsResponse {
  const user = mockUsers.find((u) => u.id === userId) ?? mockUsers[0];
  return {
    ...user,
    phone: "+234 801 234 5678",
    location: "Lagos, Nigeria",
    bio: `${user.name} is an active member of the LMS community focused on continuous technical growth and practical skill mastery.`,
    enrolledCoursesCount: 12,
    completedCoursesCount: 8,
    learningHours: 45,
    averageRating: 4.8,
    interests: ["Programming", "Data Science", "Web Development"],
    specializations: ["Python", "JavaScript", "TypeScript"],
    enrolledCourses: [
      {
        id: "crs-001",
        title: "Python for Data Science",
        instructorName: "Dr. Smith",
        progressPercent: 95,
      },
      {
        id: "crs-002",
        title: "Digital Marketing Mastery",
        instructorName: "Sarah Johnson",
        progressPercent: 88,
      },
      {
        id: "crs-003",
        title: "Web Development Bootcamp",
        instructorName: "Michael Chen",
        progressPercent: 82,
      },
    ],
    recentActivity: [
      {
        id: "uact-1",
        title: "Completed lesson: Data Visualization",
        description: "Python for Data Science",
        timeAgo: "2 hours ago",
      },
      {
        id: "uact-2",
        title: "Enrolled in: Python for Data Science",
        description: "Course enrollment confirmed",
        timeAgo: "1 day ago",
      },
      {
        id: "uact-3",
        title: "Left a review: 5 stars",
        description: "Web Development Bootcamp",
        timeAgo: "2 days ago",
      },
    ],
  };
}

export function updateMockAdminUserStatus(
  userId: string,
  status: "active" | "suspended"
) {
  mockUsers = mockUsers.map((user) =>
    user.id === userId ? { ...user, status } : user
  );
  return { status };
}

export function getMockAdminCourses(params: {
  search?: string;
  category?: string;
  status?: string;
  page?: number;
}): AdminCoursesListResponse {
  const search = params.search?.trim().toLowerCase() ?? "";
  const filtered = mockCourses.filter((course) => {
    const matchesSearch =
      !search ||
      course.title.toLowerCase().includes(search) ||
      course.instructorName.toLowerCase().includes(search);
    const matchesCategory =
      !params.category ||
      params.category === "all" ||
      course.category.toLowerCase() === params.category.toLowerCase();
    const matchesStatus =
      !params.status ||
      params.status === "all" ||
      course.status === params.status;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return {
    items: filtered,
    total: filtered.length,
    page: params.page ?? 1,
    totalPages: 1,
    stats: {
      totalCourses: mockCourses.length,
      totalStudents: 12480,
      averageRating: 4.8,
      completionRate: 98,
    },
  };
}

export function getMockAdminApprovals(params: {
  search?: string;
  status?: string;
  page?: number;
}): AdminApprovalsListResponse {
  const search = params.search?.trim().toLowerCase() ?? "";
  const approvalPool = mockCourses.filter((c) => c.status !== "draft");
  const filtered = approvalPool.filter((course) => {
    const matchesSearch =
      !search ||
      course.title.toLowerCase().includes(search) ||
      course.instructorName.toLowerCase().includes(search);
    const statusTarget =
      params.status === "approved" ? "published" : params.status;
    const matchesStatus =
      !statusTarget ||
      statusTarget === "all" ||
      course.status === statusTarget;
    return matchesSearch && matchesStatus;
  });

  const pending = approvalPool.filter((c) => c.status === "pending").length;
  const approved = approvalPool.filter((c) => c.status === "published").length;
  const rejected = approvalPool.filter((c) => c.status === "rejected").length;
  const totalReviewed = approved + rejected;

  return {
    items: filtered,
    total: filtered.length,
    page: params.page ?? 1,
    totalPages: 1,
    stats: {
      pending,
      approved,
      rejected,
      approvalRate:
        totalReviewed > 0 ? Math.round((approved / totalReviewed) * 100) : 98,
    },
  };
}

export function reviewMockCourseApproval(
  courseId: string,
  decision: "approved" | "rejected"
) {
  const nextStatus: AdminCourseRow["status"] =
    decision === "approved" ? "published" : "rejected";
  mockCourses = mockCourses.map((course) =>
    course.id === courseId ? { ...course, status: nextStatus } : course
  );
  return { status: nextStatus };
}

export function getMockAdminCategories(params: {
  search?: string;
  status?: string;
  sort?: string;
  page?: number;
}): AdminCategoriesListResponse {
  const search = params.search?.trim().toLowerCase() ?? "";
  const filtered = mockCategories
    .filter((category) => {
      const matchesSearch =
        !search ||
        category.name.toLowerCase().includes(search) ||
        category.description.toLowerCase().includes(search);
      const matchesStatus =
        !params.status ||
        params.status === "all" ||
        category.status === params.status;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (params.sort === "courses") {
        return b.coursesCount - a.coursesCount;
      }
      return a.name.localeCompare(b.name);
    });

  return {
    items: filtered,
    total: filtered.length,
    page: params.page ?? 1,
    totalPages: 1,
    stats: {
      totalCategories: mockCategories.length,
      totalCourses: mockCategories.reduce((acc, c) => acc + c.coursesCount, 0),
      totalEnrollments: 12500,
      averageRating: 4.7,
    },
  };
}

export function createMockAdminCategory(payload: {
  name: string;
  description: string;
  status: "active" | "inactive";
}) {
  const slug = payload.name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const created: AdminCategoryRow = {
    id: `cat-${Date.now()}`,
    slug: slug || `category-${Date.now()}`,
    name: payload.name.trim(),
    description: payload.description.trim(),
    coursesCount: 0,
    status: payload.status,
    createdAt: "Just now",
  };
  mockCategories = [created, ...mockCategories];
  return created;
}

export function getMockAdminWithdrawals(params: {
  status?: string;
  dateRange?: string;
  page?: number;
}): AdminWithdrawalsListResponse {
  const filtered = mockWithdrawals.filter((wd) => {
    return (
      !params.status || params.status === "all" || wd.status === params.status
    );
  });

  return {
    items: filtered,
    total: filtered.length,
    page: params.page ?? 1,
    totalPages: 1,
    stats: {
      totalWithdrawalsAmount: 8450,
      pendingCount: mockWithdrawals.filter((w) => w.status === "pending").length,
      completedCount: mockWithdrawals.filter((w) => w.status === "completed")
        .length,
      rejectedCount: mockWithdrawals.filter((w) => w.status === "rejected")
        .length,
    },
  };
}

export function reviewMockAdminWithdrawal(
  withdrawalId: string,
  decision: "completed" | "rejected"
) {
  mockWithdrawals = mockWithdrawals.map((wd) =>
    wd.id === withdrawalId ? { ...wd, status: decision } : wd
  );
  return { status: decision };
}

export function getMockAdminTransactions(params: {
  type?: string;
  dateRange?: string;
  page?: number;
}): AdminTransactionsListResponse {
  const filtered = mockTransactions.filter((txn) => {
    return !params.type || params.type === "all" || txn.type === params.type;
  });

  return {
    items: filtered,
    total: filtered.length,
    page: params.page ?? 1,
    totalPages: 1,
    stats: {
      totalRevenue: 24580,
      totalSales: 1248,
      totalWithdrawals: 8240,
      netBalance: 16340,
    },
  };
}

export function getMockAdminNotifications(params: {
  filter?: string;
  page?: number;
}): AdminNotificationsListResponse {
  const filtered = mockNotifications.filter((notif) => {
    if (!params.filter || params.filter === "all") return true;
    if (params.filter === "unread") return notif.unread;
    if (params.filter === "read") return !notif.unread;
    return notif.category === params.filter;
  });

  const unreadCount = mockNotifications.filter((n) => n.unread).length;

  return {
    items: filtered,
    total: filtered.length,
    page: params.page ?? 1,
    totalPages: 1,
    stats: {
      unread: unreadCount,
      total: mockNotifications.length,
      thisWeek: 12,
      thisMonth: 24,
    },
  };
}

export function markAllMockAdminNotificationsRead() {
  const unreadCount = mockNotifications.filter((n) => n.unread).length;
  mockNotifications = mockNotifications.map((n) => ({ ...n, unread: false }));
  return { updated: unreadCount };
}

let mockAdminSettings: AdminPlatformSettings = {
  general: {
    platformName: "LMS Academy",
    supportEmail: "support@lms.example.com",
    tagline: "Practical, industry-ready courses taught by experts.",
    defaultCurrency: "USD",
    defaultLanguage: "English",
    maintenanceMode: false,
  },
  payments: {
    commissionRatePercent: 15,
    minimumWithdrawalAmount: 50,
    payoutSchedule: "weekly",
    paystackMode: "test",
    autoApproveVerifiedPayouts: false,
  },
  policies: {
    allowStudentRegistration: true,
    autoApproveEducators: false,
    requireCourseReview: true,
    allowFreeEnrollment: true,
    maxUploadSizeMb: 500,
  },
  security: {
    enforceAdmin2FA: true,
    alertOnNewWithdrawal: true,
    alertOnCourseSubmission: true,
    sendDailyDigest: false,
    sessionTimeoutMinutes: 60,
  },
  updatedAt: "Oct 30, 2025 · 10:15 AM",
};

export function getMockAdminSettings(): AdminPlatformSettings {
  return structuredClone(mockAdminSettings);
}

export function updateMockAdminSettings(
  payload: Omit<AdminPlatformSettings, "updatedAt">
): AdminPlatformSettings {
  mockAdminSettings = {
    ...payload,
    updatedAt: "Just now",
  };
  return structuredClone(mockAdminSettings);
}

const REPORT_SERIES_BY_TIMEFRAME: Record<
  AdminReportsResponse["timeframe"],
  AdminReportsResponse["revenueSeries"]
> = {
  "7d": [
    { label: "Mon", grossRevenue: 1120, payouts: 720, netRevenue: 400, enrollments: 28, refunds: 25 },
    { label: "Tue", grossRevenue: 1480, payouts: 940, netRevenue: 540, enrollments: 35, refunds: 0 },
    { label: "Wed", grossRevenue: 980, payouts: 620, netRevenue: 360, enrollments: 22, refunds: 30 },
    { label: "Thu", grossRevenue: 1640, payouts: 1050, netRevenue: 590, enrollments: 41, refunds: 0 },
    { label: "Fri", grossRevenue: 1890, payouts: 1210, netRevenue: 680, enrollments: 46, refunds: 45 },
    { label: "Sat", grossRevenue: 1320, payouts: 840, netRevenue: 480, enrollments: 31, refunds: 0 },
    { label: "Sun", grossRevenue: 1210, payouts: 770, netRevenue: 440, enrollments: 29, refunds: 20 },
  ],
  "30d": [
    { label: "Week 1", grossRevenue: 5240, payouts: 3410, netRevenue: 1830, enrollments: 118, refunds: 120 },
    { label: "Week 2", grossRevenue: 6180, payouts: 4020, netRevenue: 2160, enrollments: 142, refunds: 95 },
    { label: "Week 3", grossRevenue: 5890, payouts: 3810, netRevenue: 2080, enrollments: 135, refunds: 140 },
    { label: "Week 4", grossRevenue: 7270, payouts: 4720, netRevenue: 2550, enrollments: 169, refunds: 110 },
  ],
  "90d": [
    { label: "Aug", grossRevenue: 16400, payouts: 10660, netRevenue: 5740, enrollments: 384, refunds: 310 },
    { label: "Sep", grossRevenue: 19850, payouts: 12900, netRevenue: 6950, enrollments: 462, refunds: 290 },
    { label: "Oct", grossRevenue: 24580, payouts: 15960, netRevenue: 8620, enrollments: 564, refunds: 465 },
  ],
  "1y": [
    { label: "Q1", grossRevenue: 38200, payouts: 24830, netRevenue: 13370, enrollments: 910, refunds: 680 },
    { label: "Q2", grossRevenue: 45900, payouts: 29835, netRevenue: 16065, enrollments: 1085, refunds: 790 },
    { label: "Q3", grossRevenue: 56100, payouts: 36465, netRevenue: 19635, enrollments: 1320, refunds: 920 },
    { label: "Q4", grossRevenue: 68400, payouts: 44460, netRevenue: 23940, enrollments: 1612, refunds: 1050 },
  ],
};

export function getMockAdminReports(
  timeframe: AdminReportsResponse["timeframe"]
): AdminReportsResponse {
  const revenueSeries = REPORT_SERIES_BY_TIMEFRAME[timeframe];
  const totalRevenue = revenueSeries.reduce((sum, p) => sum + p.grossRevenue, 0);
  const totalNet = revenueSeries.reduce((sum, p) => sum + p.netRevenue, 0);
  const totalEnrollments = revenueSeries.reduce((sum, p) => sum + p.enrollments, 0);
  const totalRefunds = revenueSeries.reduce((sum, p) => sum + p.refunds, 0);
  const refundRatePercent =
    totalRevenue > 0 ? Number(((totalRefunds / totalRevenue) * 100).toFixed(1)) : 0;

  return {
    timeframe,
    stats: {
      totalRevenue,
      revenueDelta: "↑ 14.2%",
      netMargin: totalNet,
      marginDelta: "↑ 11.8%",
      newEnrollments: totalEnrollments,
      enrollmentsDelta: "↑ 9.6%",
      refundRatePercent,
      refundDelta: "↓ 0.4%",
    },
    revenueSeries,
    categoryMetrics: [
      { category: "Programming", revenue: 9420, enrollments: 214 },
      { category: "Data Science", revenue: 6180, enrollments: 138 },
      { category: "Design", revenue: 3890, enrollments: 92 },
      { category: "Marketing", revenue: 2950, enrollments: 71 },
      { category: "Business", revenue: 2140, enrollments: 49 },
    ],
  };
}
