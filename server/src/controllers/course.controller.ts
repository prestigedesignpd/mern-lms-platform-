import type { Request, Response } from "express";

import { courseService } from "../services/course.service";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const listCourses = asyncHandler(async (req: Request, res: Response) => {
  const result = await courseService.listPublicCourses(
    req.query as unknown as Parameters<typeof courseService.listPublicCourses>[0]
  );
  res.status(200).json(result);
});

export const getCourseBySlug = asyncHandler(
  async (req: Request, res: Response) => {
    const slug = String(req.params.slug ?? "");
    const result = await courseService.getCourseBySlug(
      slug,
      req.user ? { id: req.user.id, role: req.user.role } : undefined
    );
    res.status(200).json(result);
  }
);

export const createCourse = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const course = await courseService.createCourse(req.user.id, req.body);
    res.status(201).json(course);
  }
);

export const updateCourse = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const courseId = String(req.params.id ?? "");
    const course = await courseService.updateCourse(
      courseId,
      { id: req.user.id, role: req.user.role },
      req.body
    );
    res.status(200).json(course);
  }
);

export const submitCourseForReview = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const courseId = String(req.params.id ?? "");
    const result = await courseService.submitCourseForReview(
      courseId,
      req.user.id
    );
    res.status(200).json(result);
  }
);

export const listEducatorCourses = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const items = await courseService.listEducatorCourses(req.user.id);
    res.status(200).json({ items });
  }
);

export const deleteCourse = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Authentication required.");
    const result = await courseService.deleteCourse(
      String(req.params.id ?? ""),
      { id: req.user.id, role: req.user.role }
    );
    res.status(200).json(result);
  }
);
