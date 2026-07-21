import bcrypt from "bcrypt";
import { userRepository } from "../repositories/user.repository.js";
import { refreshTokenRepository } from "../repositories/refreshToken.repository.js";
import { passwordResetRepository } from "../repositories/passwordReset.repository.js";
import { tokenService } from "./token.service.js";
import { emailService } from "./email.service.js";
import { ApiError } from "../utils/ApiError.js";
import { env } from "../config/env.js";

const SALT_ROUNDS = 12;
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

function msFromJwtExpiry(expiry) {
  // supports "15m", "7d", "1h" style strings used by jsonwebtoken
  const match = /^(\d+)([smhd])$/.exec(expiry);
  if (!match) return 15 * 60 * 1000;
  const value = Number(match[1]);
  const unit = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[match[2]];
  return value * unit;
}

function sanitizeUser(user) {
  const { password_hash, ...safe } = user;
  return safe;
}

async function issueTokenPair(user) {
  const accessToken = tokenService.signAccessToken(user);
  const refreshToken = tokenService.signRefreshToken(user);

  await refreshTokenRepository.store({
    userId: user.id,
    tokenHash: tokenService.hash(refreshToken),
    expiresAt: new Date(Date.now() + msFromJwtExpiry(env.jwtRefreshExpiry)).toISOString(),
  });

  return { accessToken, refreshToken };
}

export const authService = {
  async register({ fullName, email, password }) {
    const existing = await userRepository.findByEmail(email);
    if (existing) throw ApiError.conflict("An account with this email already exists");

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await userRepository.create({ fullName, email, passwordHash });
    const tokens = await issueTokenPair(user);

    // userRepository.create() already returns only PUBLIC_COLUMNS (no hash),
    // so no sanitize needed here — unlike login(), which selects "*".
    return { user, ...tokens };
  },

  async login({ email, password }) {
    const user = await userRepository.findByEmail(email);
    if (!user) throw ApiError.unauthorized("Invalid email or password");

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) throw ApiError.unauthorized("Invalid email or password");

    const tokens = await issueTokenPair(user);
    return { user: sanitizeUser(user), ...tokens };
  },

  async refresh(refreshToken) {
    if (!refreshToken) throw ApiError.unauthorized("Missing refresh token");

    let payload;
    try {
      payload = tokenService.verifyRefreshToken(refreshToken);
    } catch {
      throw ApiError.unauthorized("Invalid or expired refresh token");
    }

    const tokenHash = tokenService.hash(refreshToken);
    const stored = await refreshTokenRepository.findActiveByHash(tokenHash);
    if (!stored) throw ApiError.unauthorized("Refresh token has been revoked");

    const user = await userRepository.findById(payload.sub);
    if (!user) throw ApiError.unauthorized("User no longer exists");

    // Rotate: invalidate the used refresh token and issue a new pair.
    // Rotation limits the damage window if a refresh token ever leaks.
    await refreshTokenRepository.revokeByHash(tokenHash);
    const tokens = await issueTokenPair(user);

    return { user, ...tokens };
  },

  async logout(refreshToken) {
    if (!refreshToken) return;
    await refreshTokenRepository.revokeByHash(tokenService.hash(refreshToken));
  },

  async forgotPassword(email) {
    const user = await userRepository.findByEmail(email);
    // Always resolve successfully, whether or not the account exists —
    // otherwise this endpoint becomes a way to enumerate registered emails.
    if (!user) return;

    const rawToken = tokenService.generateOpaqueToken();
    await passwordResetRepository.create({
      userId: user.id,
      tokenHash: tokenService.hash(rawToken),
      expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS).toISOString(),
    });

    const resetUrl = `${env.clientUrl}/reset-password?token=${rawToken}`;
    await emailService.sendPasswordResetEmail(user.email, resetUrl);
  },

  async resetPassword({ token, password }) {
    const tokenHash = tokenService.hash(token);
    const record = await passwordResetRepository.findValidByHash(tokenHash);
    if (!record) throw ApiError.badRequest("This reset link is invalid or has expired");

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    await userRepository.updatePassword(record.user_id, passwordHash);
    await passwordResetRepository.markUsed(record.id);
    // Resetting the password invalidates every existing session.
    await refreshTokenRepository.revokeAllForUser(record.user_id);
  },

  sanitizeUser,
};
