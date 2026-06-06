import { Router } from "express";
import { updateTaskStatus } from "../controllers/task.controller.ts";

const router = Router();

router.patch("/:taskId/status", updateTaskStatus);

export default router;