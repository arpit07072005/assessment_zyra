"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const errorHandler_1 = require("./middleware/errorHandler");
const requestLogger_1 = require("./middleware/requestLogger");
const students_1 = __importDefault(require("./routes/students"));
const tasks_1 = __importDefault(require("./routes/tasks"));
const app = (0, express_1.default)();
exports.app = app;
const PORT = process.env["PORT"] ?? 3001;

app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(errorHandler_1.attachRequestId);
app.use(requestLogger_1.requestLogger);
// Routes 
app.use("/students", students_1.default);
app.use("/tasks", tasks_1.default);
// Health check 
app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});
//  Error handler
app.use(errorHandler_1.errorHandler);
app.listen(PORT, () => {
    console.log(`[server] Zyra backend running on http://localhost:${PORT}`);
});
