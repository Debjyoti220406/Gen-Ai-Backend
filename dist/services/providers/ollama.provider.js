import http from "node:http";
import https from "node:https";
import { ApiError } from "../../utils/ApiError.js";
export class OllamaProvider {
    constructor() {
        this.name = "ollama";
        this.displayName = "Ollama";
    }
    async generate(input) {
        const endpoint = process.env.OLLAMA_API_URL ?? "http://localhost:11434/api/generate";
        const payload = {
            model: input.model ?? "llama3.2",
            prompt: input.prompt,
            system: input.systemPrompt ?? "You are a polished and concise assistant.",
            stream: false,
            temperature: input.temperature ?? 0.7,
            options: {
                top_p: input.topP ?? 0.9,
                num_predict: input.maxTokens ?? 512,
            },
        };
        const response = await this.postJson(endpoint, payload, {});
        const reply = this.extractReply(response);
        return { reply, provider: this.name, model: payload.model, status: "ok" };
    }
    async health() {
        try {
            const endpoint = process.env.OLLAMA_API_URL ?? "http://localhost:11434/api/generate";
            await this.postJson(endpoint, { model: "llama3.2", prompt: "health", stream: false }, {});
            return { name: this.name, displayName: this.displayName, available: true, message: "Ollama is reachable" };
        }
        catch {
            return { name: this.name, displayName: this.displayName, available: false, message: "Ollama is not reachable" };
        }
    }
    async postJson(url, body, headers) {
        return await new Promise((resolve, reject) => {
            const client = url.startsWith("https") ? https : http;
            const req = client.request(url, {
                method: "POST",
                headers: {
                    ...headers,
                    "Content-Type": "application/json",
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
                            const message = parsed?.error?.message ?? parsed?.error ?? parsed?.message ?? "Ollama provider request failed";
                            reject(new ApiError(message, res.statusCode));
                            return;
                        }
                        resolve(parsed);
                    }
                    catch {
                        reject(new ApiError("Ollama returned an invalid response", 502));
                    }
                });
            });
            req.on("error", reject);
            req.write(JSON.stringify(body));
            req.end();
        });
    }
    extractReply(response) {
        if (typeof response?.response === "string") {
            return response.response;
        }
        if (typeof response?.message === "string") {
            return response.message;
        }
        throw new ApiError("Ollama response could not be parsed", 502);
    }
}
