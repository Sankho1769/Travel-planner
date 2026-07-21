import jwt from "jsonwebtoken";
import crypto from "crypto";
import { env } from "../config/env.js";

export const tokenService = {
  signAccessToken(user) {
    return jwt.sign({ sub: user.id, role: user.role }, env.jwtAccessSecret, {
      expiresIn: env.jwtAccessExpiry,
    });
  },

  signRefreshToken(user) {
    return jwt.sign({ sub: user.id }, env.jwtRefreshSecret, {
      expiresIn: env.jwtRefreshExpiry,
    });
  },

  verifyAccessToken(token) {
    return jwt.verify(token, env.jwtAccessSecret);
  },

  verifyRefreshToken(token) {
    return jwt.verify(token, env.jwtRefreshSecret);
  },

  // Refresh tokens and password-reset tokens are stored hashed, the same
  // way passwords are — a stolen DB snapshot alone shouldn't be enough to
  // impersonate a session or reset someone's password.
  hash(token) {
    return crypto.createHash("sha256").update(token).digest("hex");
  },

  generateOpaqueToken() {
    return crypto.randomBytes(32).toString("hex");
  },
};
