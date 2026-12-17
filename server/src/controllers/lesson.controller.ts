import type { Request, Response } from "express";

import { courseService } from "../services/course.service";
import { quizService } from "../services/quiz.service";
import { videoService } from "../services/video.service";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const createSection = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const section = await courseService.createSection(req.user.id, req.body);
    res.status(201).json(section);
  }
);

export const updateSection = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const section = await courseService.updateSection(
      String(req.params.id ?? ""),
      { id: req.user.id, role: req.user.role },
      req.body
    );
    res.status(200).json(section);
  }
);

export const deleteSection = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const result = await courseService.deleteSection(
      String(req.params.id ?? ""),
      { id: req.user.id, role: req.user.role }
    );
    res.status(200).json(result);
  }
);

export const createLesson = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const lesson = await courseService.createLesson(req.user.id, req.body);
    res.status(201).json(lesson);
  }
);

export const updateLesson = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const lesson = await courseService.updateLesson(
      String(req.params.id ?? ""),
      { id: req.user.id, role: req.user.role },
      req.body
    );
    res.status(200).json(lesson);
  }
);

export const deleteLesson = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const result = await courseService.deleteLesson(
      String(req.params.id ?? ""),
      { id: req.user.id, role: req.user.role }
    );
    res.status(200).json(result);
  }
);

export const getLessonPlayback = asyncHandler(
  async (req: Request, res: Response) => {
    const lessonId = String(req.params.id ?? "");
    const result = await videoService.getLessonPlaybackUrl(
      lessonId,
      req.user ? { id: req.user.id, role: req.user.role } : undefined
    );
    res.status(200).json(result);
  }
);

export const upsertLessonQuiz = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const quiz = await quizService.upsertQuiz(
      String(req.params.id ?? ""),
      { id: req.user.id, role: req.user.role },
      req.body
    );
    res.status(200).json(quiz);
  }
);

export const getLessonQuiz = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const quiz = await quizService.getQuiz(String(req.params.id ?? ""), {
      id: req.user.id,
      role: req.user.role,
    });
    res.status(200).json(quiz);
  }
);

export const submitLessonQuiz = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const { answers } = req.body as { answers: number[] };
    const result = await quizService.submitQuiz(
      req.user.id,
      String(req.params.id ?? ""),
      answers
    );
    res.status(200).json(result);
  }
);
