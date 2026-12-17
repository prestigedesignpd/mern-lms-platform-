import { issueCertificateIfEligible } from "../jobs/certificate.job";
import { Enrollment } from "../models/Enrollment.model";
import { Lesson } from "../models/Lesson.model";
import { Progress } from "../models/Progress.model";
import { ApiError } from "../utils/ApiError";

export const progressService = {
  async getCourseProgress(studentId: string, courseId: string) {
    const progress = await Progress.findOne({
      student: studentId,
      course: courseId,
    });

    if (!progress) {
      return {
        completedLessonIds: [] as string[],
        lastLessonId: null as string | null,
        progressPercent: 0,
      };
    }

    return {
      completedLessonIds: progress.completedLessons.map((id) => id.toString()),
      lastLessonId: progress.lastLesson ? progress.lastLesson.toString() : null,
      progressPercent: progress.progressPercent,
    };
  },

  async updateLessonProgress(
    studentId: string,
    payload: { courseId: string; lessonId: string; completed: boolean }
  ) {
    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: payload.courseId,
    });
    if (!enrollment) {
      throw new ApiError(403, "You are not enrolled in this course.");
    }

    const lesson = await Lesson.findOne({
      _id: payload.lessonId,
      course: payload.courseId,
    });
    if (!lesson) {
      throw new ApiError(
        400,
        "Lesson does not belong to the specified enrolled course."
      );
    }

    const totalLessons = await Lesson.countDocuments({
      course: payload.courseId,
    });

    let progress = await Progress.findOne({
      student: studentId,
      course: payload.courseId,
    });

    if (!progress) {
      progress = await Progress.create({
        student: studentId,
        course: payload.courseId,
        completedLessons: [],
        progressPercent: 0,
      });
    }

    const completedSet = new Set(
      progress.completedLessons.map((id) => id.toString())
    );

    if (payload.completed) {
      completedSet.add(lesson._id.toString());
    } else {
      completedSet.delete(lesson._id.toString());
    }

    const completedCount = completedSet.size;
    const progressPercent =
      totalLessons > 0
        ? Math.min(100, Math.round((completedCount / totalLessons) * 100))
        : 0;

    progress.completedLessons = Array.from(completedSet) as unknown as typeof progress.completedLessons;
    progress.lastLesson = lesson._id;
    progress.progressPercent = progressPercent;
    await progress.save();

    let certificateId: string | undefined;
    if (progressPercent === 100) {
      const cert = await issueCertificateIfEligible(studentId, payload.courseId);
      certificateId = cert?._id.toString();
    }

    return {
      progressPercent,
      completedLessonsCount: completedCount,
      totalLessons,
      ...(certificateId ? { certificateId } : {}),
    };
  },
};
