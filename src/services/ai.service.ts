import { ApiError } from "../utils/ApiError.js";
import type { AiChatInput as AiChatRequest, AiProviderName } from "../validators/ai.validation.js";
import { ProviderFactory } from "./providers/provider.factory.js";
import type { AiChatResult, ProviderHealthStatus } from "./providers/provider.interface.js";

export class AiService {
  public async chat(input: AiChatRequest): Promise<AiChatResult> {
    const providerName = this.normalizeProvider(input.provider);
    const providersToTry = this.getProvidersToTry(providerName);
    let lastError: unknown;

    for (const candidate of providersToTry) {
      const provider = ProviderFactory.create(candidate);

      try {
        return await provider.generate({
          provider: candidate,
          prompt: input.prompt,
          images: input.images,
          model: candidate === providerName ? input.model : undefined,
          systemPrompt: input.systemPrompt,
          temperature: input.temperature,
          topP: input.topP,
          maxTokens: input.maxTokens,
          stream: input.stream,
        });
      } catch (error) {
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

  public async health(providerName?: AiProviderName): Promise<ProviderHealthStatus[]> {
    const providers = providerName
      ? [ProviderFactory.create(providerName)]
      : ProviderFactory.list().map(({ name }) => ProviderFactory.create(name));

    return await Promise.all(providers.map((provider) => provider.health()));
  }

  private normalizeProvider(provider?: AiProviderName): AiProviderName {
    if (provider === "sarvam" || provider === "grok" || provider === "ollama") {
      return provider;
    }

    return "ollama";
  }

  private getProvidersToTry(providerName: AiProviderName): AiProviderName[] {
    const ordered: AiProviderName[] = [providerName];

    for (const fallback of ["grok", "ollama", "sarvam"] as AiProviderName[]) {
      if (!ordered.includes(fallback)) {
        ordered.push(fallback);
      }
    }

    return ordered;
  }

  private buildFallbackReply(providerName: AiProviderName, reason: string): string {
    return `I couldn't complete that request with ${providerName}. ${reason}`;
  }
}
