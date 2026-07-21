import { Router } from "express";
import { tripController } from "../controllers/trip.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import {
  createTripSchema,
  updateTripSchema,
  tripIdParamSchema,
  listTripsQuerySchema,
} from "../validations/trip.validation.js";

const router = Router();

// Public: viewing a trip via its share link doesn't require login.
router.get("/shared/:token", tripController.getShared);

router.use(authenticate);

router.post("/", validate(createTripSchema), tripController.create);
router.get("/", validate(listTripsQuerySchema), tripController.list);
router.get("/:id", validate(tripIdParamSchema), tripController.getById);
router.patch("/:id", validate(updateTripSchema), tripController.update);
router.delete("/:id", validate(tripIdParamSchema), tripController.remove);
router.post("/:id/duplicate", validate(tripIdParamSchema), tripController.duplicate);
router.post("/:id/share", validate(tripIdParamSchema), tripController.share);

export default router;
