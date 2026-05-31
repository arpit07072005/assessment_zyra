"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mockData_1 = require("../data/mockData");
const router = (0, express_1.Router)();
const VALID_STATUSES = ["todo", "in_progress", "completed"];

router.patch("/:taskId/status", (req, res, next) => {
    try {
        const { taskId } = req.params;
        const { status } = req.body;
        if (!status) {
            const err = new Error('Request body must include a "status" field');
            err.statusCode = 400;
            return next(err);
        }
        if (!VALID_STATUSES.includes(status)) {
            const err = new Error(`Invalid status "${status}". Must be one of: ${VALID_STATUSES.join(", ")}`);
            err.statusCode = 400;
            return next(err);
        }
        const taskIndex = mockData_1.tasks.findIndex((t) => t.id === taskId);
        if (taskIndex === -1) {
            const err = new Error(`Task with id "${taskId}" not found`);
            err.statusCode = 404;
            return next(err);
        }
        // Mutate in-memory (mock persistence)
        const task = mockData_1.tasks[taskIndex];
        if (!task) {
            const err = new Error("Task not found");
            err.statusCode = 404;
            return next(err);
        }
        task.status = status;
        task.updatedAt = new Date().toISOString();
        res.json({ task });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
