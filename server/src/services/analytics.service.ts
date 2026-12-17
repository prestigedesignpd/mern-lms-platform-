import { Course } from "../models/Course.model";
import { Enrollment } from "../models/Enrollment.model";
import { Payment } from "../models/Payment.model";
import { Progress } from "../models/Progress.model";
import { Settings } from "../models/Settings.model";

export const analyticsService = {
  async getEducatorAnalytics(educatorId: string) {
    const [courses, settings] = await Promise.all([
      Course.find({ instructor: educatorId }),
      Settings.findOne({ key: "platform" }),
    ]);

    const courseIds = courses.map((c) => c._id);
    const [totalEnrollments, successfulPayments] = await Promise.all([
      Enrollment.countDocuments({ course: { $in: courseIds } }),
      Payment.find({ course: { $in: courseIds }, status: "success" }),
    ]);

    const commissionRate =
      (settings?.payments.commissionRatePercent ?? 15) / 100;
    const grossEarnings = successfulPayments.reduce(
      (sum, p) => sum + p.amountMinor / 100,
      0
    );
    const netEarnings = Number((grossEarnings * (1 - commissionRate)).toFixed(2));

    const ratedCourses = courses.filter((c) => c.reviewsCount > 0);
    const averageRating =
      ratedCourses.length > 0
        ? Number(
            (
              ratedCourses.reduce((sum, c) => sum + c.ratingAverage, 0) /
              ratedCourses.length
            ).toFixed(1)
          )
        : 0;

    return {
      stats: {
        totalCourses: courses.length,
        totalStudents: totalEnrollments,
        totalEarnings: netEarnings,
        averageRating,
      },
      topCourses: courses
        .sort((a, b) => b.studentsCount - a.studentsCount)
        .slice(0, 5),
    };
  },

  async getEducatorStudents(educatorId: string) {
    const courses = await Course.find({ instructor: educatorId }).select(
      "_id title"
    );
    const courseIds = courses.map((c) => c._id);

    const [enrollments, progresses] = await Promise.all([
      Enrollment.find({ course: { $in: courseIds } })
        .populate("student", "name email avatarUrl")
        .populate("course", "title slug")
        .sort({ enrolledAt: -1 })
        .limit(100),
      Progress.find({ course: { $in: courseIds } }),
    ]);

    const progressMap = new Map(
      progresses.map((p) => [
        `${p.student.toString()}:${p.course.toString()}`,
        p.progressPercent,
      ])
    );

    return enrollments.map((e) => ({
      enrollmentId: e._id.toString(),
      student: e.student,
      course: e.course,
      status: e.status,
      enrolledAt: e.enrolledAt,
      progressPercent:
        progressMap.get(
          `${e.student._id.toString()}:${e.course._id.toString()}`
        ) ?? 0,
    }));
  },
};
