/**
 * Centralized response shape used by every controller:
 *   { success: boolean, message: string, data: any, error: any }
 */
export function sendSuccess(res, { message = "OK", data = null, statusCode = 200 } = {}) {
  return res.status(statusCode).json({ success: true, message, data });
}

export function sendError(res, { message = "Something went wrong", statusCode = 500, error = null } = {}) {
  return res.status(statusCode).json({ success: false, message, error });
}
