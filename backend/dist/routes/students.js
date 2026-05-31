"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mockData_1 = require("../data/mockData");
const router = (0, express_1.Router)();

router.get("/:id/action-center", (req, res, next) => {
    try {
        const { id } = req.params;
        const student = mockData_1.students.find((s) => s.id === id);
        if (!student) {
            const err = new Error(`Student with id "${id}" not found`);
            err.statusCode = 404;
            return next(err);
        }
        const studentTasks = mockData_1.tasks.filter((t) => t.studentId === id);
        const studentMessages = mockData_1.messages.filter((m) => m.studentId === id);
        const unreadCount = studentMessages.filter((m) => !m.read).length;
        // Urgency: urgent if any open task is "urgent" priority,
        // high if any open task is "high", otherwise normal.
        const openTasks = studentTasks.filter((t) => t.status !== "completed");
        let urgencyLevel = "normal";
        if (openTasks.some((t) => t.priority === "urgent")) {
            urgencyLevel = "urgent";
        }
        else if (openTasks.some((t) => t.priority === "high")) {
            urgencyLevel = "high";
        }
        res.json({
            student,
            tasks: studentTasks,
            messages: studentMessages,
            unreadCount,
            urgencyLevel,
        });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
