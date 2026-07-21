import { logger } from "../config/logger.js";

export const emailService = {
  // Phase 2 ships without a wired email provider. This keeps the reset
  // flow fully functional in dev (the link is logged) while giving later
  // phases a single seam to swap in SES/Resend/SendGrid.
  async sendPasswordResetEmail(email, resetUrl) {
    logger.info(`[email:dev] Password reset link for ${email}: ${resetUrl}`);
    return { delivered: false, devLoggedOnly: true };
  },
};
