import { AiService } from "../services/ai.service.js";
import { sendSuccess } from "../utils/ApiResponse.js";
const aiService = new AiService();
export const chatWithAi = async (req, res, next) => {
    try {
        const result = await aiService.chat(req.body);
        sendSuccess(res, "AI response generated successfully", {
            reply: result.reply,
            provider: result.provider,
            model: result.model,
            status: result.status,
        });
    }
    catch (error) {
        console.error("Error in chatWithAi:", error);
        next(error);
    }
};
export const getAiProviders = async (_req, res, next) => {
    try {
        const statuses = await aiService.health();
        sendSuccess(res, "AI providers fetched successfully", { providers: statuses });
    }
    catch (error) {
        console.error("Error in getAiProviders:", error);
        next(error);
    }
};
