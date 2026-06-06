import { Router } from "express";
import { getStudentActionCenter } from "../controllers/student.controller.ts";

const router = Router();

router.get("/:id/action-center", getStudentActionCenter);

export default router;