import https from "node:https";
import { ApiError } from "../../utils/ApiError.js";
import type { AiChatInput, AiChatResult, AiProvider, ProviderHealthStatus } from "./provider.interface.js";

export class GrokProvider implements AiProvider {
  readonly name = "grok" as const;
  readonly displayName = "Grok";

  async generate(input: AiChatInput): Promise<AiChatResult> {
    const endpoint = process.env.GROK_API_URL ?? process.env.GROQ_API_URL ?? "https://api.groq.com/openai/v1/chat/completions";
    const apiKey = process.env.GROK_API_KEY;

    if (!apiKey) {
      throw new ApiError("Grok API key is not configured", 500);
    }

    const userMessageContent = input.images && input.images.length > 0
      ? [
          { type: "text", text: input.prompt },
          ...input.images.map((img) => ({
            type: "image_url",
            image_url: { url: img },
          })),
        ]
      : input.prompt;

    const chosenModel = input.images && input.images.length > 0
      ? (input.model === "llama-3.3-70b-versatile" || !input.model ? "llama-3.2-11b-vision-preview" : input.model)
      : (input.model ?? "llama-3.3-70b-versatile");

    const payload = {
      model: chosenModel,
      messages: [
        { role: "system", content: input.systemPrompt ?? "You are a helpful assistant." },
        { role: "user", content: userMessageContent },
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
    return { reply, provider: this.name, model: chosenModel, status: "ok" };
  }

  async health(): Promise<ProviderHealthStatus> {
    if (!process.env.GROK_API_KEY) {
      return { name: this.name, displayName: this.displayName, available: false, message: "Grok API key is missing" };
    }

    return { name: this.name, displayName: this.displayName, available: true, message: "Grok configuration detected" };
  }

  private async postJson(url: string, body: unknown, headers: Record<string, string>): Promise<any> {
    return await new Promise((resolve, reject) => {
      const req = https.request(
        url,
        {
          method: "POST",
          headers: {
            ...headers,
          },
        },
        (res) => {
          let data = "";
          res.on("data", (chunk) => {
            data += chunk;
          });
          res.on("end", () => {
            try {
              const parsed = JSON.parse(data);
              if (res.statusCode && res.statusCode >= 400) {
                const message = parsed?.error?.message ?? parsed?.message ?? parsed?.detail ?? "Grok provider request failed";
                reject(new ApiError(message, res.statusCode));
                return;
              }
              resolve(parsed);
            } catch {
              reject(new ApiError("Grok returned an invalid response", 502));
            }
          });
        },
      );

      req.on("error", reject);
      req.write(JSON.stringify(body));
      req.end();
    });
  }

  private extractReply(response: any): string {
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

    if (typeof response?.response === "string") {
      return response.response;
    }

    if (typeof response?.message === "string") {
      return response.message;
    }

    if (typeof response?.error?.message === "string") {
      return response.error.message;
    }

    return "The selected provider returned an empty response.";
  }
}
