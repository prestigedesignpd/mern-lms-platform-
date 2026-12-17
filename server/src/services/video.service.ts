import { ROLES, type UserRole } from "../constants/roles";
import { Enrollment } from "../models/Enrollment.model";
import { Lesson } from "../models/Lesson.model";
import { Course } from "../models/Course.model";
import { ApiError } from "../utils/ApiError";
import { imagekitService } from "./imagekit.service";

export const videoService = {
  async getLessonPlaybackUrl(
    lessonId: string,
    viewer?: { id: string; role: UserRole }
  ) {
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      throw new ApiError(404, "Lesson not found.");
    }

    const course = await Course.findById(lesson.course);
    if (!course) {
      throw new ApiError(404, "Course not found.");
    }

    const isAdmin = viewer?.role === ROLES.ADMIN;
    const isOwner =
      viewer?.role === ROLES.EDUCATOR &&
      course.instructor.toString() === viewer.id;

    if (!lesson.isPreview && !isAdmin && !isOwner) {
      if (!viewer) {
        throw new ApiError(401, "Sign in to access this lesson.");
      }

      const enrollment = await Enrollment.findOne({
        student: viewer.id,
        course: course._id,
      });
      if (!enrollment) {
        throw new ApiError(
          403,
          "Enroll in this course to access protected lesson videos."
        );
      }
    }

    const mediaSource = lesson.videoUrl ?? lesson.videoFileId;
    if (!mediaSource) {
      throw new ApiError(404, "No video media attached to this lesson.");
    }

    const expireSeconds = 3600;
    const signedUrl = imagekitService.getSignedMediaUrl(
      mediaSource,
      expireSeconds
    );

    return {
      signedUrl,
      expiresAt: new Date(Date.now() + expireSeconds * 1000).toISOString(),
    };
  },
};
