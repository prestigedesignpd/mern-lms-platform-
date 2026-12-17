import { Course } from "../models/Course.model";
import { Enrollment } from "../models/Enrollment.model";
import { Review } from "../models/Review.model";
import { ApiError } from "../utils/ApiError";

export const reviewService = {
  async listCourseReviews(courseId: string) {
    return Review.find({ course: courseId })
      .populate("student", "name avatarUrl")
      .sort({ createdAt: -1 });
  },

  async addOrUpdateReview(
    studentId: string,
    courseId: string,
    payload: { rating: number; comment: string }
  ) {
    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId,
    });
    if (!enrollment) {
      throw new ApiError(403, "Enroll in this course before leaving a review.");
    }

    const review = await Review.findOneAndUpdate(
      { student: studentId, course: courseId },
      { rating: payload.rating, comment: payload.comment },
      { upsert: true, new: true, runValidators: true }
    );

    const stats = await Review.aggregate<{
      _id: null;
      avg: number;
      count: number;
    }>([
      { $match: { course: review.course } },
      {
        $group: {
          _id: null,
          avg: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    const agg = stats[0];
    if (agg) {
      await Course.findByIdAndUpdate(courseId, {
        ratingAverage: Number(agg.avg.toFixed(2)),
        reviewsCount: agg.count,
      });
    }

    return review;
  },
};
