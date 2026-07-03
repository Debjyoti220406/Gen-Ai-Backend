import { Router } from "express";
import { chatWithAi, getAiProviders } from "../controllers/ai.controller.js";
import { validate } from "../middleware/validate.middleware.js";
import { aiChatSchema } from "../validators/ai.validation.js";
const router = Router();
router.get("/providers", getAiProviders);
router.post("/chat", validate(aiChatSchema), chatWithAi);
export default router;
