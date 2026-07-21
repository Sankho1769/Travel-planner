import { Router } from "express";
import healthRoutes from "./health.routes.js";
import authRoutes from "./auth.routes.js";
import userRoutes from "./user.routes.js";
import tripRoutes from "./trip.routes.js";
import aiRoutes from "./ai.routes.js";
import weatherRoutes from "./weather.routes.js";
import flightRoutes from "./flight.routes.js";
import hotelRoutes from "./hotel.routes.js";
import placesRoutes from "./places.routes.js";
import expenseRoutes from "./expense.routes.js";
import chatRoutes from "./chat.routes.js";

const router = Router();

router.use("/", healthRoutes);
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/trips", tripRoutes);
router.use("/ai", aiRoutes);
router.use("/weather", weatherRoutes);
router.use("/flights", flightRoutes);
router.use("/hotels", hotelRoutes);
router.use("/places", placesRoutes);
router.use("/expenses", expenseRoutes);
router.use("/chat", chatRoutes);

export default router;
