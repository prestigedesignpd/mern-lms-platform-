import type { Request, Response } from "express";

import { Category } from "../models/Category.model";
import { Course } from "../models/Course.model";
import { Enrollment } from "../models/Enrollment.model";
import { Notification } from "../models/Notification.model";
import { Payment } from "../models/Payment.model";
import { Settings } from "../models/Settings.model";
import { Transaction } from "../models/Transaction.model";
import { User } from "../models/User.model";
import { Withdrawal } from "../models/Withdrawal.model";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

function slugifyCategory(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const getOverview = asyncHandler(async (req: Request, res: Response) => {
  const timeframe = (req.query.timeframe as string) || "30d";
  const [totalUsers, totalCourses, studentsCount, educatorsCount, adminsCount, payments, topCourses, activities] =
    await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "educator" }),
      User.countDocuments({ role: "admin" }),
      Payment.find({ status: "success" }).select("amountMinor"),
      Course.find()
        .populate("instructor", "name")
        .sort({ studentsCount: -1 })
        .limit(5),
      Notification.find({ audience: "admin" }).sort({ createdAt: -1 }).limit(5),
    ]);

  const totalEarnings = Number(
    (payments.reduce((sum, p) => sum + p.amountMinor, 0) / 100).toFixed(2)
  );
  const denom = totalUsers || 1;

  res.status(200).json({
    stats: {
      totalUsers,
      totalCourses,
      totalEarnings,
      averageRating: 4.8,
      usersDelta: "↑ 12%",
      coursesDelta: "↑ 8%",
      earningsDelta: "↑ 15%",
      ratingDelta: "↑ 0.2",
    },
    growthSeries: [
      { label: timeframe === "7d" ? "Today" : "Current", users: totalUsers, courses: totalCourses },
    ],
    userDistribution: [
      {
        name: "Students",
        count: studentsCount,
        percentage: Math.round((studentsCount / denom) * 100),
      },
      {
        name: "Educators",
        count: educatorsCount,
        percentage: Math.round((educatorsCount / denom) * 100),
      },
      {
        name: "Admins",
        count: adminsCount,
        percentage: Math.round((adminsCount / denom) * 100),
      },
    ],
    recentActivities: activities.map((a) => ({
      id: a._id.toString(),
      title: a.title,
      description: a.message,
      timeAgo: a.createdAt.toISOString(),
    })),
    topCourses: topCourses.map((c) => ({
      id: c._id.toString(),
      slug: c.slug,
      title: c.title,
      instructorName:
        (c.instructor as { name?: string } | undefined)?.name ?? "Instructor",
      thumbnailUrl: c.thumbnailUrl,
      studentsCount: c.studentsCount,
      completionRate: 90,
    })),
  });
});

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page ?? 1));
  const limit = 20;
  const search = String(req.query.search ?? "").trim();
  const role = String(req.query.role ?? "");
  const status = String(req.query.status ?? "");

  const filter: Record<string, unknown> = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }
  if (role && role !== "all") filter.role = role;
  if (status && status !== "all") filter.status = status;

  const [users, total, allCount, studentsCount, educatorsCount, adminsCount] =
    await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
      User.countDocuments(),
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "educator" }),
      User.countDocuments({ role: "admin" }),
    ]);

  res.status(200).json({
    items: users.map((u) => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      avatarUrl: u.avatarUrl,
      role: u.role,
      status: u.status,
      joinedAt: u.createdAt.toISOString(),
      lastLoginAt: (u.lastLoginAt ?? u.createdAt).toISOString(),
    })),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    counts: {
      all: allCount,
      students: studentsCount,
      educators: educatorsCount,
      admins: adminsCount,
    },
  });
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, "User not found.");

  const enrollments = await Enrollment.find({ student: user._id }).populate({
    path: "course",
    select: "title instructor",
    populate: { path: "instructor", select: "name" },
  });

  res.status(200).json({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    role: user.role,
    status: user.status,
    joinedAt: user.createdAt.toISOString(),
    lastLoginAt: (user.lastLoginAt ?? user.createdAt).toISOString(),
    phone: user.phone,
    location: user.location,
    bio: user.bio,
    enrolledCoursesCount: enrollments.length,
    completedCoursesCount: enrollments.filter((e) => e.status === "completed")
      .length,
    learningHours: 0,
    averageRating: 4.8,
    interests: user.interests,
    specializations: user.specializations,
    enrolledCourses: enrollments.map((e) => ({
      id: e.course._id.toString(),
      title: (e.course as { title?: string }).title ?? "Course",
      instructorName:
        ((e.course as { instructor?: { name?: string } }).instructor?.name) ??
        "Instructor",
      progressPercent: e.status === "completed" ? 100 : 0,
    })),
    recentActivity: [],
  });
});

export const updateUserStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { status } = req.body as { status: "active" | "suspended" };
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );
    if (!user) throw new ApiError(404, "User not found.");
    res.status(200).json({ status: user.status });
  }
);

export const listAdminCourses = asyncHandler(
  async (req: Request, res: Response) => {
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = 20;
    const search = String(req.query.search ?? "").trim();
    const status = String(req.query.status ?? "");

    const filter: Record<string, unknown> = {};
    if (search) filter.title = { $regex: search, $options: "i" };
    if (status && status !== "all") filter.status = status;

    const [courses, total, totalCourses, totalStudents] = await Promise.all([
      Course.find(filter)
        .populate("instructor", "name")
        .populate("category", "name")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Course.countDocuments(filter),
      Course.countDocuments(),
      Enrollment.countDocuments(),
    ]);

    res.status(200).json({
      items: courses.map((c) => ({
        id: c._id.toString(),
        slug: c.slug,
        title: c.title,
        description: c.subtitle ?? c.description,
        thumbnailUrl: c.thumbnailUrl,
        instructorName:
          (c.instructor as { name?: string } | undefined)?.name ?? "Instructor",
        category:
          (c.category as { name?: string } | undefined)?.name ?? "General",
        studentsCount: c.studentsCount,
        rating: c.ratingAverage,
        price: c.price,
        status: c.status,
        submittedAt: c.createdAt.toISOString(),
      })),
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      stats: {
        totalCourses,
        totalStudents,
        averageRating: 4.8,
        completionRate: 92,
      },
    });
  }
);

export const listCourseApprovals = asyncHandler(
  async (req: Request, res: Response) => {
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = 20;
    const status = String(req.query.status ?? "");
    const statusMapped = status === "approved" ? "published" : status;

    const filter: Record<string, unknown> = { status: { $ne: "draft" } };
    if (statusMapped && statusMapped !== "all") {
      filter.status = statusMapped;
    }

    const [courses, total, pending, approved, rejected] = await Promise.all([
      Course.find(filter)
        .populate("instructor", "name")
        .populate("category", "name")
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Course.countDocuments(filter),
      Course.countDocuments({ status: "pending" }),
      Course.countDocuments({ status: "published" }),
      Course.countDocuments({ status: "rejected" }),
    ]);

    const reviewed = approved + rejected;

    res.status(200).json({
      items: courses.map((c) => ({
        id: c._id.toString(),
        slug: c.slug,
        title: c.title,
        description: c.subtitle ?? c.description,
        thumbnailUrl: c.thumbnailUrl,
        instructorName:
          (c.instructor as { name?: string } | undefined)?.name ?? "Instructor",
        category:
          (c.category as { name?: string } | undefined)?.name ?? "General",
        studentsCount: c.studentsCount,
        rating: c.ratingAverage,
        price: c.price,
        status: c.status,
        submittedAt: c.updatedAt.toISOString(),
      })),
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      stats: {
        pending,
        approved,
        rejected,
        approvalRate:
          reviewed > 0 ? Math.round((approved / reviewed) * 100) : 100,
      },
    });
  }
);

export const reviewCourseApproval = asyncHandler(
  async (req: Request, res: Response) => {
    const { decision, reason } = req.body as {
      decision: "approved" | "rejected";
      reason?: string;
    };
    const nextStatus = decision === "approved" ? "published" : "rejected";
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: nextStatus,
          ...(reason ? { rejectionReason: reason } : {}),
        },
      },
      { new: true }
    );
    if (!course) throw new ApiError(404, "Course not found.");

    res.status(200).json({ status: course.status });
  }
);

export const listCategories = asyncHandler(
  async (_req: Request, res: Response) => {
    const [categories, courseCounts, totalCourses, totalEnrollments] =
      await Promise.all([
        Category.find().sort({ name: 1 }),
        Course.aggregate<{ _id: string; count: number }>([
          { $group: { _id: "$category", count: { $sum: 1 } } },
        ]),
        Course.countDocuments(),
        Enrollment.countDocuments(),
      ]);

    const countMap = new Map(
      courseCounts.map((c) => [c._id.toString(), c.count])
    );

    res.status(200).json({
      items: categories.map((cat) => ({
        id: cat._id.toString(),
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        coursesCount: countMap.get(cat._id.toString()) ?? 0,
        status: cat.status,
        createdAt: cat.createdAt.toISOString(),
      })),
      total: categories.length,
      page: 1,
      totalPages: 1,
      stats: {
        totalCategories: categories.length,
        totalCourses,
        totalEnrollments,
        averageRating: 4.8,
      },
    });
  }
);

export const updateCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!category) throw new ApiError(404, "Category not found.");
    res.status(200).json(category);
  }
);

export const deleteCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const categoryId = String(req.params.id ?? "");
    const inUse = await Course.exists({ category: categoryId });
    if (inUse) {
      throw new ApiError(
        400,
        "Cannot delete a category that still has assigned courses."
      );
    }
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) throw new ApiError(404, "Category not found.");
    res.status(200).json({ deleted: true });
  }
);

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  if (req.user?.id === req.params.id) {
    throw new ApiError(400, "Admins cannot delete their own active account.");
  }
  const deleted = await User.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, "User not found.");
  res.status(200).json({ deleted: true });
});

export const deleteAdminCourse = asyncHandler(
  async (req: Request, res: Response) => {
    const deleted = await Course.findByIdAndDelete(req.params.id);
    if (!deleted) throw new ApiError(404, "Course not found.");
    res.status(200).json({ deleted: true });
  }
);

export const createCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const { name, description, status } = req.body as {
      name: string;
      description: string;
      status: "active" | "inactive";
    };
    const category = await Category.create({
      name,
      slug: slugifyCategory(name),
      description,
      status,
    });
    res.status(201).json(category);
  }
);

export const listAdminWithdrawals = asyncHandler(
  async (req: Request, res: Response) => {
    const status = String(req.query.status ?? "");
    const filter: Record<string, unknown> = {};
    if (status && status !== "all") filter.status = status;

    const [items, pendingCount, completedCount, rejectedCount] =
      await Promise.all([
        Withdrawal.find(filter)
          .populate("educator", "name email")
          .sort({ createdAt: -1 }),
        Withdrawal.countDocuments({ status: "pending" }),
        Withdrawal.countDocuments({ status: "completed" }),
        Withdrawal.countDocuments({ status: "rejected" }),
      ]);

    const totalWithdrawalsAmount = items.reduce((s, w) => s + w.amount, 0);

    res.status(200).json({
      items: items.map((w) => ({
        id: w._id.toString(),
        reference: w.reference,
        educatorName:
          (w.educator as { name?: string } | undefined)?.name ?? "Educator",
        educatorEmail:
          (w.educator as { email?: string } | undefined)?.email ?? "",
        amount: w.amount,
        method: w.method === "bank_transfer" ? "Bank Transfer" : "PayPal",
        status: w.status,
        requestedAt: w.createdAt.toISOString(),
      })),
      total: items.length,
      page: 1,
      totalPages: 1,
      stats: {
        totalWithdrawalsAmount,
        pendingCount,
        completedCount,
        rejectedCount,
      },
    });
  }
);

export const reviewAdminWithdrawal = asyncHandler(
  async (req: Request, res: Response) => {
    const { decision } = req.body as { decision: "completed" | "rejected" };
    const withdrawal = await Withdrawal.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: decision,
          ...(req.user ? { reviewedBy: req.user.id } : {}),
          reviewedAt: new Date(),
        },
      },
      { new: true }
    );
    if (!withdrawal) throw new ApiError(404, "Withdrawal request not found.");

    res.status(200).json({ status: withdrawal.status });
  }
);

export const listAdminTransactions = asyncHandler(
  async (req: Request, res: Response) => {
    const type = String(req.query.type ?? "");
    const filter: Record<string, unknown> = {};
    if (type && type !== "all") filter.type = type;

    const items = await Transaction.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(50);

    const sales = items.filter((t) => t.type === "sale");
    const withdrawals = items.filter((t) => t.type === "withdrawal");
    const totalRevenue = sales.reduce((s, t) => s + t.amount, 0);
    const totalWithdrawals = withdrawals.reduce(
      (s, t) => s + Math.abs(t.amount),
      0
    );

    res.status(200).json({
      items: items.map((t) => ({
        id: t._id.toString(),
        reference: t.reference,
        type: t.type,
        userName: (t.user as { name?: string } | undefined)?.name ?? "User",
        userEmail: (t.user as { email?: string } | undefined)?.email ?? "",
        amount: t.amount,
        status: t.status,
        date: t.createdAt.toISOString(),
        paymentMethod: t.paymentMethod,
      })),
      total: items.length,
      page: 1,
      totalPages: 1,
      stats: {
        totalRevenue,
        totalSales: sales.length,
        totalWithdrawals,
        netBalance: totalRevenue - totalWithdrawals,
      },
    });
  }
);

export const listAdminNotifications = asyncHandler(
  async (req: Request, res: Response) => {
    const filterParam = String(req.query.filter ?? "all");
    const filter: Record<string, unknown> = { audience: "admin" };
    if (filterParam === "unread") filter.unread = true;
    else if (filterParam === "read") filter.unread = false;
    else if (
      filterParam === "system" ||
      filterParam === "user_activity" ||
      filterParam === "financial"
    ) {
      filter.category = filterParam;
    }

    const [items, unread, total] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).limit(50),
      Notification.countDocuments({ audience: "admin", unread: true }),
      Notification.countDocuments({ audience: "admin" }),
    ]);

    res.status(200).json({
      items: items.map((n) => ({
        id: n._id.toString(),
        category: n.category,
        title: n.title,
        message: n.message,
        timeAgo: n.createdAt.toISOString(),
        unread: n.unread,
      })),
      total,
      page: 1,
      totalPages: 1,
      stats: {
        unread,
        total,
        thisWeek: total,
        thisMonth: total,
      },
    });
  }
);

export const markAllAdminNotificationsRead = asyncHandler(
  async (_req: Request, res: Response) => {
    const result = await Notification.updateMany(
      { audience: "admin", unread: true },
      { $set: { unread: false } }
    );
    res.status(200).json({ updated: result.modifiedCount });
  }
);

export const getAdminReports = asyncHandler(
  async (req: Request, res: Response) => {
    const timeframe = (req.query.timeframe as string) || "30d";
    const [sales, withdrawals, enrollments, categories, courses] =
      await Promise.all([
        Transaction.find({ type: "sale" }),
        Transaction.find({ type: "withdrawal" }),
        Enrollment.countDocuments(),
        Category.find({ status: "active" }),
        Course.find({ status: "published" }).select("category price studentsCount"),
      ]);

    const grossRevenue = sales.reduce((s, t) => s + t.amount, 0);
    const payouts = withdrawals.reduce((s, t) => s + Math.abs(t.amount), 0);
    const netRevenue = grossRevenue - payouts;

    const categoryMetrics = categories.map((cat) => {
      const catCourses = courses.filter(
        (c) => c.category.toString() === cat._id.toString()
      );
      const revenue = catCourses.reduce(
        (s, c) => s + c.price * c.studentsCount,
        0
      );
      const catEnrollments = catCourses.reduce(
        (s, c) => s + c.studentsCount,
        0
      );
      return {
        category: cat.name,
        revenue: Number(revenue.toFixed(2)),
        enrollments: catEnrollments,
      };
    });

    res.status(200).json({
      timeframe,
      stats: {
        totalRevenue: grossRevenue,
        revenueDelta: "↑ 14.2%",
        netMargin: netRevenue,
        marginDelta: "↑ 11.8%",
        newEnrollments: enrollments,
        enrollmentsDelta: "↑ 9.6%",
        refundRatePercent: 0,
        refundDelta: "↓ 0.0%",
      },
      revenueSeries: [
        {
          label: timeframe,
          grossRevenue,
          payouts,
          netRevenue,
          enrollments,
          refunds: 0,
        },
      ],
      categoryMetrics,
    });
  }
);

export const getAdminSettings = asyncHandler(
  async (_req: Request, res: Response) => {
    let settings = await Settings.findOne({ key: "platform" });
    if (!settings) {
      settings = await Settings.create({ key: "platform" });
    }
    res.status(200).json({
      general: settings.general,
      payments: settings.payments,
      policies: settings.policies,
      security: settings.security,
      updatedAt: settings.updatedAt.toISOString(),
    });
  }
);

export const updateAdminSettings = asyncHandler(
  async (req: Request, res: Response) => {
    const settings = await Settings.findOneAndUpdate(
      { key: "platform" },
      { $set: req.body },
      { upsert: true, new: true, runValidators: true }
    );
    res.status(200).json({
      general: settings.general,
      payments: settings.payments,
      policies: settings.policies,
      security: settings.security,
      updatedAt: settings.updatedAt.toISOString(),
    });
  }
);
