import express from "express";
import cors from "cors";

import { requestLogger } from "./middleware/requestLogger";
import studentRoutes from "./routes/students";
import taskRoutes from "./routes/tasks";
import { attachRequestId, errorHandler } from "./middleware/errorHandler";

const app = express();
const PORT = process.env["PORT"] ?? 3001;

app.use(cors());
app.use(express.json());
app.use(attachRequestId);
app.use(requestLogger);


app.use("/students", studentRoutes);
app.use("/tasks", taskRoutes);


app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`App running on http://localhost:${PORT}`);
});

export { app };
