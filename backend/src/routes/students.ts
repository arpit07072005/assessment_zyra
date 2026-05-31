import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { students, tasks, messages } from "../data/mockData";

const router = Router();

/**
 * GET /students/:id/action-center
 *
 * Returns a student's profile, their tasks, unread message count,
 * all messages, and a computed urgency level.
 */
router.get(
  "/:id/action-center",
  (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { id } = req.params;

      const student = students.find((s) => s.id === id);
      if (!student) {
        const err: Error & { statusCode?: number } = new Error(
          `Student with id "${id}" not found`
        );
        err.statusCode = 404;
        return next(err);
      }

      const studentTasks = tasks.filter((t) => t.studentId === id);
      const studentMessages = messages.filter((m) => m.studentId === id);
      const unreadCount = studentMessages.filter((m) => !m.read).length;

      // Urgency: urgent if any open task is "urgent" priority,
      // high if any open task is "high", otherwise normal.
      const openTasks = studentTasks.filter((t) => t.status !== "completed");
      let urgencyLevel: "urgent" | "high" | "normal" = "normal";
      if (openTasks.some((t) => t.priority === "urgent")) {
        urgencyLevel = "urgent";
      } else if (openTasks.some((t) => t.priority === "high")) {
        urgencyLevel = "high";
      }

      res.json({
        student,
        tasks: studentTasks,
        messages: studentMessages,
        unreadCount,
        urgencyLevel,
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
