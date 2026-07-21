import { authService } from "../services/auth.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import { env } from "../config/env.js";

const REFRESH_COOKIE = "refreshToken";

const refreshCookieOptions = {
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: "lax",
  path: "/api/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000, // matches JWT_REFRESH_EXPIRY default (7d)
};

function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE, token, refreshCookieOptions);
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE, { path: "/api/auth" });
}

export const authController = {
  register: asyncHandler(async (req, res) => {
    const { user, accessToken, refreshToken } = await authService.register(req.body);
    setRefreshCookie(res, refreshToken);
    return sendSuccess(res, {
      statusCode: 201,
      message: "Account created",
      data: { user, accessToken },
    });
  }),

  login: asyncHandler(async (req, res) => {
    const { user, accessToken, refreshToken } = await authService.login(req.body);
    setRefreshCookie(res, refreshToken);
    return sendSuccess(res, {
      message: "Logged in",
      data: { user, accessToken },
    });
  }),

  refresh: asyncHandler(async (req, res) => {
    const incoming = req.cookies?.[REFRESH_COOKIE];
    const { user, accessToken, refreshToken } = await authService.refresh(incoming);
    setRefreshCookie(res, refreshToken);
    return sendSuccess(res, {
      message: "Token refreshed",
      data: { user: authService.sanitizeUser(user), accessToken },
    });
  }),

  logout: asyncHandler(async (req, res) => {
    const incoming = req.cookies?.[REFRESH_COOKIE];
    await authService.logout(incoming);
    clearRefreshCookie(res);
    return sendSuccess(res, { message: "Logged out" });
  }),

  forgotPassword: asyncHandler(async (req, res) => {
    await authService.forgotPassword(req.body.email);
    return sendSuccess(res, {
      message: "If that email is registered, a reset link has been sent",
    });
  }),

  resetPassword: asyncHandler(async (req, res) => {
    await authService.resetPassword(req.body);
    return sendSuccess(res, { message: "Password has been reset" });
  }),

  me: asyncHandler(async (req, res) => {
    return sendSuccess(res, { data: { user: req.user } });
  }),
};
