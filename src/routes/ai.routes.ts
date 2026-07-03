import { Router } from "express";
import { chatWithAi, getAiProviders } from "../controllers/ai.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { aiChatSchema, aiProviderSchema } from "../validators/ai.validation.js";

const router = Router();

router.get("/providers", getAiProviders);
router.post("/chat", validate(aiChatSchema), chatWithAi);

export default router;
