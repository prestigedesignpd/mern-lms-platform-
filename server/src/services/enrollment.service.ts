import { Course } from "../models/Course.model";
import { Enrollment } from "../models/Enrollment.model";
import { Progress } from "../models/Progress.model";
import { Settings } from "../models/Settings.model";
import { ApiError } from "../utils/ApiError";

export const enrollmentService = {
  async getMyCourses(studentId: string) {
    const enrollments = await Enrollment.find({ student: studentId })
      .populate({
        path: "course",
        populate: [
          { path: "instructor", select: "name avatarUrl" },
          { path: "category", select: "name slug" },
        ],
      })
      .sort({ enrolledAt: -1 });

    const progresses = await Progress.find({ student: studentId });
    const progressMap = new Map(
      progresses.map((p) => [p.course.toString(), p.progressPercent])
    );

    return enrollments.map((enrollment) => ({
      enrollmentId: enrollment._id.toString(),
      status: enrollment.status,
      enrolledAt: enrollment.enrolledAt,
      progressPercent: progressMap.get(enrollment.course._id.toString()) ?? 0,
      course: enrollment.course,
    }));
  },

  async enrollFreeCourse(studentId: string, courseId: string) {
    const settings = await Settings.findOne({ key: "platform" });
    if (settings && !settings.policies.allowFreeEnrollment) {
      throw new ApiError(403, "Free course enrollment is currently disabled.");
    }

    const course = await Course.findById(courseId);
    if (!course || course.status !== "published") {
      throw new ApiError(404, "Course not found.");
    }

    if (course.price > 0) {
      throw new ApiError(
        400,
        "Paid courses require verified payment before enrollment."
      );
    }

    const existing = await Enrollment.findOne({
      student: studentId,
      course: course._id,
    });
    if (existing) {
      return { enrolled: true, enrollmentId: existing._id.toString() };
    }

    const created = await Enrollment.create({
      student: studentId,
      course: course._id,
      status: "active",
    });

    await Course.findByIdAndUpdate(course._id, {
      $inc: { studentsCount: 1 },
    });

    return { enrolled: true, enrollmentId: created._id.toString() };
  },
};
