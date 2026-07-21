import { Router } from "express";
import { placesController } from "../controllers/places.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import { tripPlacesSchema } from "../validations/places.validation.js";

const router = Router();

router.use(authenticate);
router.get("/trips/:id", validate(tripPlacesSchema), placesController.getForTrip);

export default router;
