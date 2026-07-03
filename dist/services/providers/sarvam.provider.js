import https from "node:https";
import { ApiError } from "../../utils/ApiError.js";
export class SarvamProvider {
    constructor() {
        this.name = "sarvam";
        this.displayName = "Sarvam AI";
    }
    async generate(input) {
        const endpoint = process.env.SARVAM_API_URL ?? "https://api.sarvam.ai/v1/chat/completions";
        const apiKey = process.env.SARVAM_API_KEY;
        if (!apiKey) {
            throw new ApiError("Sarvam API key is not configured", 500);
        }
        const payload = {
            model: input.model ?? "sarvam-30b",
            messages: [
                { role: "system", content: input.systemPrompt ?? "You are a helpful assistant." },
                { role: "user", content: input.prompt },
            ],
            temperature: input.temperature ?? 0.7,
            top_p: input.topP ?? 0.9,
            max_tokens: input.maxTokens ?? 512,
        };
        const response = await this.postJson(endpoint, payload, {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        });
        const reply = this.extractReply(response);
        return { reply, provider: this.name, model: input.model ?? "sarvam-30b", status: "ok" };
    }
    async health() {
        if (!process.env.SARVAM_API_KEY) {
            return { name: this.name, displayName: this.displayName, available: false, message: "Sarvam API key is missing" };
        }
        return { name: this.name, displayName: this.displayName, available: true, message: "Sarvam configuration detected" };
    }
    async postJson(url, body, headers) {
        return await new Promise((resolve, reject) => {
            const req = https.request(url, {
                method: "POST",
                headers: {
                    ...headers,
                },
            }, (res) => {
                let data = "";
                res.on("data", (chunk) => {
                    data += chunk;
                });
                res.on("end", () => {
                    try {
                        const parsed = JSON.parse(data);
                        if (res.statusCode && res.statusCode >= 400) {
                            const message = parsed?.error?.message ?? parsed?.message ?? parsed?.detail ?? "Sarvam provider request failed";
                            reject(new ApiError(message, res.statusCode));
                            return;
                        }
                        resolve(parsed);
                    }
                    catch {
                        reject(new ApiError("Sarvam returned an invalid response", 502));
                    }
                });
            });
            req.on("error", reject);
            req.write(JSON.stringify(body));
            req.end();
        });
    }
    extractReply(response) {
        const choice = response?.choices?.[0];
        if (choice?.message) {
            const message = choice.message;
            if (typeof message.content === "string" && message.content.trim()) {
                return message.content;
            }
            if (typeof message.reasoning_content === "string" && message.reasoning_content.trim()) {
                return message.reasoning_content;
            }
        }
        if (typeof choice?.text === "string" && choice.text.trim()) {
            return choice.text;
        }
        if (typeof response?.output?.[0]?.content?.[0]?.text === "string") {
            return response.output[0].content[0].text;
        }
        if (typeof response?.response === "string") {
            return response.response;
        }
        if (typeof response?.message === "string") {
            return response.message;
        }
        if (typeof response?.result === "string") {
            return response.result;
        }
        if (typeof response?.error?.message === "string") {
            return response.error.message;
        }
        return "The selected provider returned an empty response.";
    }
}
