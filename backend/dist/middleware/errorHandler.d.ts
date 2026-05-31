import type { Request, Response, NextFunction } from "express";

export declare function attachRequestId(req: Request, res: Response, next: NextFunction): void;
export interface AppError extends Error {
    statusCode?: number;
}

export declare function errorHandler(err: AppError, req: Request, res: Response, _next: NextFunction): void;
