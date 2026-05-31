import type { Request, Response, NextFunction } from "express";

export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const start = Date.now();
  const { method, url, ip } = req;

  res.on("finish", () => {
    const duration = Date.now() - start;
    const { statusCode } = res;
    const requestId = res.getHeader("X-Request-Id") as string | undefined;
    console.log(
      `[${new Date().toISOString()}] ${method} ${url} ${statusCode} ${duration}ms requestId=${requestId ?? "n/a"} ip=${ip ?? "unknown"}`
    );
  });

  next();
}
