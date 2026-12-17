import { ROLES, type UserRole } from "../constants/roles";
import { Course } from "../models/Course.model";
import { Enrollment } from "../models/Enrollment.model";
import { Lesson } from "../models/Lesson.model";
import { Quiz } from "../models/Quiz.model";
import { QuizAttempt } from "../models/QuizAttempt.model";
import { ApiError } from "../utils/ApiError";
import { progressService } from "./progress.service";

export const quizService = {
  async upsertQuiz(
    lessonId: string,
    actor: { id: string; role: UserRole },
    payload: {
      passingScorePercent: number;
      questions: {
        prompt: string;
        options: string[];
        correctOptionIndex: number;
        explanation?: string;
      }[];
    }
  ) {
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) throw new ApiError(404, "Lesson not found.");
    if (lesson.type !== "quiz") {
      throw new ApiError(400, "Quiz questions can only be attached to quiz lessons.");
    }

    const course = await Course.findById(lesson.course);
    if (!course) throw new ApiError(404, "Course not found.");

    if (
      actor.role !== ROLES.ADMIN &&
      course.instructor.toString() !== actor.id
    ) {
      throw new ApiError(403, "You can only edit quizzes for your own courses.");
    }

    for (const q of payload.questions) {
      if (q.correctOptionIndex >= q.options.length) {
        throw new ApiError(
          400,
          "correctOptionIndex must reference a valid option."
        );
      }
    }

    const quiz = await Quiz.findOneAndUpdate(
      { lesson: lesson._id },
      {
        lesson: lesson._id,
        course: course._id,
        passingScorePercent: payload.passingScorePercent,
        questions: payload.questions,
      },
      { upsert: true, new: true, runValidators: true }
    );

    return quiz;
  },

  async getQuiz(lessonId: string, viewer: { id: string; role: UserRole }) {
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) throw new ApiError(404, "Lesson not found.");

    const course = await Course.findById(lesson.course);
    if (!course) throw new ApiError(404, "Course not found.");

    const isAdmin = viewer.role === ROLES.ADMIN;
    const isOwner =
      viewer.role === ROLES.EDUCATOR &&
      course.instructor.toString() === viewer.id;

    if (!lesson.isPreview && !isAdmin && !isOwner) {
      const enrolled = await Enrollment.findOne({
        student: viewer.id,
        course: course._id,
      });
      if (!enrolled) {
        throw new ApiError(403, "Enroll in this course to take this quiz.");
      }
    }

    const quiz = await Quiz.findOne({ lesson: lesson._id });
    if (!quiz) {
      throw new ApiError(404, "Quiz not yet configured for this lesson.");
    }

    const latestAttempt = await QuizAttempt.findOne({
      student: viewer.id,
      lesson: lesson._id,
    }).sort({ createdAt: -1 });

    // Never expose correctOptionIndex or explanation to students before submission
    const questions =
      isAdmin || isOwner
        ? quiz.questions
        : quiz.questions.map((q) => ({
            prompt: q.prompt,
            options: q.options,
          }));

    return {
      id: quiz._id.toString(),
      lessonId: lesson._id.toString(),
      passingScorePercent: quiz.passingScorePercent,
      questions,
      latestAttempt: latestAttempt
        ? {
            scorePercent: latestAttempt.scorePercent,
            passed: latestAttempt.passed,
            submittedAt: latestAttempt.submittedAt.toISOString(),
          }
        : null,
    };
  },

  async submitQuiz(
    studentId: string,
    lessonId: string,
    answers: number[]
  ) {
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) throw new ApiError(404, "Lesson not found.");

    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: lesson.course,
    });
    if (!enrollment) {
      throw new ApiError(403, "Enroll in this course before submitting a quiz.");
    }

    const quiz = await Quiz.findOne({ lesson: lesson._id });
    if (!quiz || quiz.questions.length === 0) {
      throw new ApiError(404, "Quiz has no questions.");
    }

    if (answers.length !== quiz.questions.length) {
      throw new ApiError(
        400,
        `Expected ${quiz.questions.length} answers, received ${answers.length}.`
      );
    }

    let correctCount = 0;
    const results = quiz.questions.map((question, idx) => {
      const selected = answers[idx];
      const isCorrect = selected === question.correctOptionIndex;
      if (isCorrect) correctCount += 1;
      return {
        questionIndex: idx,
        selectedOptionIndex: selected,
        correctOptionIndex: question.correctOptionIndex,
        isCorrect,
        ...(question.explanation ? { explanation: question.explanation } : {}),
      };
    });

    const scorePercent = Math.round(
      (correctCount / quiz.questions.length) * 100
    );
    const passed = scorePercent >= quiz.passingScorePercent;

    await QuizAttempt.create({
      student: studentId,
      lesson: lesson._id,
      course: lesson.course,
      answers,
      scorePercent,
      passed,
      submittedAt: new Date(),
    });

    let progressUpdate: Awaited<
      ReturnType<typeof progressService.updateLessonProgress>
    > | null = null;

    if (passed) {
      progressUpdate = await progressService.updateLessonProgress(studentId, {
        courseId: lesson.course.toString(),
        lessonId: lesson._id.toString(),
        completed: true,
      });
    }

    return {
      scorePercent,
      correctCount,
      totalQuestions: quiz.questions.length,
      passingScorePercent: quiz.passingScorePercent,
      passed,
      results,
      ...(progressUpdate ? { progress: progressUpdate } : {}),
    };
  },
};
