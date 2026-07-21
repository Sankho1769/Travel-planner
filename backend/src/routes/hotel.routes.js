import { Router } from "express";
import { hotelController } from "../controllers/hotel.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import { searchHotelsSchema } from "../validations/hotel.validation.js";

const router = Router();

router.use(authenticate);
// City/airport lookup for the destination picker is served by
// GET /api/flights/airports (subType AIRPORT,CITY) — reused as-is
// rather than duplicating the same Amadeus location search here.
router.get("/search", validate(searchHotelsSchema), hotelController.search);

export default router;
