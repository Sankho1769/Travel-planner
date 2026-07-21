import { Router } from "express";
import { aiController } from "../controllers/ai.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { aiLimiter } from "../middleware/rateLimiter.js";
import { validate } from "../middleware/validate.js";
import { tripIdParamSchema } from "../validations/ai.validation.js";

const router = Router();

router.use(authenticate);
router.post(
  "/trips/:id/itinerary",
  aiLimiter,
  validate(tripIdParamSchema),
  aiController.generateItinerary
);
router.get("/trips/:id/itinerary", validate(tripIdParamSchema), aiController.getItinerary);

export default router;
