import { Router } from "express";
import { chatController } from "../controllers/chat.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { chatLimiter } from "../middleware/rateLimiter.js";
import { validate } from "../middleware/validate.js";
import { sendMessageSchema, getHistorySchema } from "../validations/chat.validation.js";

const router = Router();

router.use(authenticate);
router.get("/messages", validate(getHistorySchema), chatController.getHistory);
router.post("/messages", chatLimiter, validate(sendMessageSchema), chatController.sendMessage);

export default router;
