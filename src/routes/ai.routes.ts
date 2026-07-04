import { Router } from "express";
import { aiController } from "../controllers/ai.controller.js";
import { validate } from "../middleware/validate.middleware.js";
import { aiChatSchema } from "../validators/ai.validation.js";

const router = Router();

router.post("/chat", validate(aiChatSchema), aiController.chat);

export default router;
