import { ApiError } from "../utils/ApiError.js";

/**
 * Usage: router.delete("/x", authenticate, authorize("admin"), controller)
 * Must run after `authenticate` so req.user is already set.
 */
export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) throw ApiError.unauthorized();
    if (!allowedRoles.includes(req.user.role)) {
      throw ApiError.forbidden("You do not have permission to perform this action");
    }
    next();
  };
}
