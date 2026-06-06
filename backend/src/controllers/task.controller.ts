import { Request, Response, NextFunction } from "express";
import { tasks } from "../data/mockData";

const VALID_STATUSES = [
  "todo",
  "in_progress",
  "completed",
] as const;

type TaskStatus = (typeof VALID_STATUSES)[number];

export const updateTaskStatus = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const { taskId } = req.params;
    const { status } = req.body as { status?: string };

    if (!status) {
      const err: Error & { statusCode?: number } = new Error(
        'Request body must include a "status" field'
      );
      err.statusCode = 400;
      return next(err);
    }

    if (!VALID_STATUSES.includes(status as TaskStatus)) {
      const err: Error & { statusCode?: number } = new Error(
        `Invalid status "${status}"`
      );
      err.statusCode = 400;
      return next(err);
    }

    const task = tasks.find((t) => t.id === taskId);

    if (!task) {
      const err: Error & { statusCode?: number } = new Error(
        `Task with id "${taskId}" not found`
      );
      err.statusCode = 404;
      return next(err);
    }

    task.status = status as TaskStatus;
    task.updatedAt = new Date().toISOString();

    res.status(200).json({
      task,
    });
  } catch (error) {
    next(error);
  }
};