"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachRequestId = attachRequestId;
exports.errorHandler = errorHandler;
const crypto_1 = require("crypto");
/** Attach a unique request ID to every incoming request. */
function attachRequestId(req, res, next) {
    const requestId = (0, crypto_1.randomUUID)();
    req.headers["x-request-id"] = requestId;
    res.setHeader("X-Request-Id", requestId);
    next();
}
/* Central error handler — must be registered last. */
function errorHandler(err, req, res, 
// eslint-disable-next-line @typescript-eslint/no-unused-vars
_next) {
    const requestId = req.headers["x-request-id"];
    const statusCode = err.statusCode ?? 500;
    console.error(`[ERROR] requestId=${requestId ?? "n/a"} status=${statusCode} message=${err.message}`);
    res.status(statusCode).json({
        error: {
            message: err.message ?? "Internal server error",
            requestId,
        },
    });
}