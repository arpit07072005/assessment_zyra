"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestLogger = requestLogger;
function requestLogger(req, res, next) {
    const start = Date.now();
    const { method, url, ip } = req;
    res.on("finish", () => {
        const duration = Date.now() - start;
        const { statusCode } = res;
        const requestId = res.getHeader("X-Request-Id");
        console.log(`[${new Date().toISOString()}] ${method} ${url} ${statusCode} ${duration}ms requestId=${requestId ?? "n/a"} ip=${ip ?? "unknown"}`);
    });
    next();
}
