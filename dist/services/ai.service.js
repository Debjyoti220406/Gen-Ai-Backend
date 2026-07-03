import { ApiError } from "../utils/ApiError.js";
import { ProviderFactory } from "./providers/provider.factory.js";
export class AiService {
    async chat(input) {
        const providerName = this.normalizeProvider(input.provider);
        const providersToTry = this.getProvidersToTry(providerName);
        let lastError;
        for (const candidate of providersToTry) {
            const provider = ProviderFactory.create(candidate);
            try {
                return await provider.generate({
                    provider: candidate,
                    prompt: input.prompt,
                    model: candidate === providerName ? input.model : undefined,
                    systemPrompt: input.systemPrompt,
                    temperature: input.temperature,
                    topP: input.topP,
                    maxTokens: input.maxTokens,
                    stream: input.stream,
                });
            }
            catch (error) {
                lastError = error;
            }
        }
        if (lastError instanceof ApiError) {
            return {
                reply: this.buildFallbackReply(providerName, lastError.message),
                provider: providerName,
                model: input.model,
                status: "error",
            };
        }
        return {
            reply: this.buildFallbackReply(providerName, "The selected AI provider is unavailable right now."),
            provider: providerName,
            model: input.model,
            status: "error",
        };
    }
    async health(providerName) {
        const providers = providerName
            ? [ProviderFactory.create(providerName)]
            : ProviderFactory.list().map(({ name }) => ProviderFactory.create(name));
        return await Promise.all(providers.map((provider) => provider.health()));
    }
    normalizeProvider(provider) {
        if (provider === "sarvam" || provider === "grok" || provider === "ollama") {
            return provider;
        }
        return "ollama";
    }
    getProvidersToTry(providerName) {
        const ordered = [providerName];
        for (const fallback of ["grok", "ollama", "sarvam"]) {
            if (!ordered.includes(fallback)) {
                ordered.push(fallback);
            }
        }
        return ordered;
    }
    buildFallbackReply(providerName, reason) {
        return `I couldn't complete that request with ${providerName}. ${reason}`;
    }
}
