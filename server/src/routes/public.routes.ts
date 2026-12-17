import { Router } from "express";

import { Category } from "../models/Category.model";
import { Course } from "../models/Course.model";
import { User } from "../models/User.model";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const publicRouter = Router();

publicRouter.get(
  "/categories",
  asyncHandler(async (_req, res) => {
    const categories = await Category.find({ status: "active" }).sort({
      name: 1,
    });
    const counts = await Course.aggregate<{ _id: string; count: number }>([
      { $match: { status: "published" } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

    res.status(200).json({
      items: categories.map((cat) => ({
        id: cat._id.toString(),
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        coursesCount: countMap.get(cat._id.toString()) ?? 0,
      })),
    });
  })
);

publicRouter.get(
  "/instructors",
  asyncHandler(async (_req, res) => {
    const educators = await User.find({
      role: "educator",
      status: "active",
    })
      .select("name avatarUrl bio specializations")
      .sort({ createdAt: -1 })
      .limit(50);

    const courseStats = await Course.aggregate<{
      _id: string;
      coursesCount: number;
      studentsCount: number;
      ratingSum: number;
    }>([
      { $match: { status: "published" } },
      {
        $group: {
          _id: "$instructor",
          coursesCount: { $sum: 1 },
          studentsCount: { $sum: "$studentsCount" },
          ratingSum: { $avg: "$ratingAverage" },
        },
      },
    ]);
    const statsMap = new Map(
      courseStats.map((s) => [s._id.toString(), s])
    );

    res.status(200).json({
      items: educators.map((ed) => {
        const st = statsMap.get(ed._id.toString());
        return {
          id: ed._id.toString(),
          name: ed.name,
          avatarUrl: ed.avatarUrl,
          bio: ed.bio,
          specializations: ed.specializations,
          coursesCount: st?.coursesCount ?? 0,
          studentsCount: st?.studentsCount ?? 0,
          rating: st?.ratingSum ? Number(st.ratingSum.toFixed(1)) : 4.8,
        };
      }),
    });
  })
);

publicRouter.get(
  "/instructors/:id",
  asyncHandler(async (req, res) => {
    const instructorId = String(req.params.id ?? "");
    const educator = await User.findOne({
      _id: instructorId,
      role: "educator",
      status: "active",
    });

    if (!educator) {
      throw new ApiError(404, "Instructor not found.");
    }

    const courses = await Course.find({
      instructor: educator._id,
      status: "published",
    })
      .populate("category", "name slug")
      .sort({ studentsCount: -1 });

    res.status(200).json({
      instructor: {
        id: educator._id.toString(),
        name: educator.name,
        avatarUrl: educator.avatarUrl,
        bio: educator.bio,
        location: educator.location,
        specializations: educator.specializations,
      },
      courses,
    });
  })
);
