import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import { supabase } from "../config/supabase.js";

const router = Router();

router.get(
  "/health",
  asyncHandler(async (req, res) => {
    // Cheap query to confirm the Supabase connection is alive.
    const { error } = await supabase.from("users").select("id").limit(1);

    return sendSuccess(res, {
      message: "AI Travel Planner API is healthy",
      data: {
        server: "ok",
        database: error ? "unreachable" : "ok",
        timestamp: new Date().toISOString(),
      },
    });
  })
);

export default router;
