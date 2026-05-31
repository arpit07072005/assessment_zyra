import { randomUUID } from "crypto";
import type { Request, Response, NextFunction } from "express";

/** Attach a unique request ID to every incoming request. */
export function attachRequestId(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const requestId = randomUUID();
  req.headers["x-request-id"] = requestId;
  res.setHeader("X-Request-Id", requestId);
  next();
}

export interface AppError extends Error {
  statusCode?: number;
}

/** Central error handler — must be registered last. */
export function errorHandler(
  err: AppError,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  const requestId = req.headers["x-request-id"] as string | undefined;
  const statusCode = err.statusCode ?? 500;

  console.error(
    `[ERROR] requestId=${requestId ?? "n/a"} status=${statusCode} message=${err.message}`
  );

  res.status(statusCode).json({
    error: {
      message: err.message ?? "Internal server error",
      requestId,
    },
  });
}
