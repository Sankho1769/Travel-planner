import { ApiError } from "../utils/ApiError.js";
import { sendError } from "../utils/response.js";
import { logger } from "../config/logger.js";
import { env } from "../config/env.js";

export function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const isApiError = err instanceof ApiError;
  const statusCode = isApiError ? err.statusCode : 500;
  const message = isApiError ? err.message : "Internal server error";

  logger.error(`${req.method} ${req.originalUrl} -> ${statusCode}: ${err.message}`, {
    stack: err.stack,
  });

  return sendError(res, {
    statusCode,
    message,
    error: env.nodeEnv === "development" ? { details: err.details, stack: err.stack } : undefined,
  });
}
