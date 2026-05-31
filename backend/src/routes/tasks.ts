import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { tasks } from "../data/mockData";

const router = Router();

const VALID_STATUSES = ["todo", "in_progress", "completed"] as const;
type TaskStatus = (typeof VALID_STATUSES)[number];

/**
 * PATCH /tasks/:taskId/status
 *
 * Body: { status: "todo" | "in_progress" | "completed" }
 * Returns the updated task.
 */
router.patch(
  "/:taskId/status",
  (req: Request, res: Response, next: NextFunction): void => {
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
          `Invalid status "${status}". Must be one of: ${VALID_STATUSES.join(", ")}`
        );
        err.statusCode = 400;
        return next(err);
      }

      const taskIndex = tasks.findIndex((t) => t.id === taskId);
      if (taskIndex === -1) {
        const err: Error & { statusCode?: number } = new Error(
          `Task with id "${taskId}" not found`
        );
        err.statusCode = 404;
        return next(err);
      }

      // Mutate in-memory (mock persistence)
      const task = tasks[taskIndex];
      if (!task) {
        const err: Error & { statusCode?: number } = new Error("Task not found");
        err.statusCode = 404;
        return next(err);
      }
      task.status = status as TaskStatus;
      task.updatedAt = new Date().toISOString();

      res.json({ task });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
