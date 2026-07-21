import { Router } from "express";
import { flightController } from "../controllers/flight.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import { searchFlightsSchema, airportSearchSchema } from "../validations/flight.validation.js";

const router = Router();

router.use(authenticate);
router.get("/airports", validate(airportSearchSchema), flightController.searchAirports);
router.get("/search", validate(searchFlightsSchema), flightController.search);

export default router;
