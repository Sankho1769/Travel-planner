import { Router } from "express";
import { weatherController } from "../controllers/weather.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import { tripIdParamSchema, destinationQuerySchema } from "../validations/weather.validation.js";

const router = Router();

router.use(authenticate);
router.get("/", validate(destinationQuerySchema), weatherController.getForDestination);
router.get("/trips/:id", validate(tripIdParamSchema), weatherController.getForTrip);

export default router;
