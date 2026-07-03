import { GrokProvider } from "./grok.provider.js";
import { OllamaProvider } from "./ollama.provider.js";
import { SarvamProvider } from "./sarvam.provider.js";
import type { AiProvider, AiProviderName } from "./provider.interface.js";

export class ProviderFactory {
  private static providers: Record<AiProviderName, AiProvider> = {
    sarvam: new SarvamProvider(),
    grok: new GrokProvider(),
    ollama: new OllamaProvider(),
  };

  static create(providerName?: AiProviderName): AiProvider {
    const provider = providerName ?? "ollama";
    return this.providers[provider] ?? this.providers.ollama;
  }

  static list(): Array<{ name: AiProviderName; displayName: string }> {
    return Object.values(this.providers).map((provider) => ({
      name: provider.name,
      displayName: provider.displayName,
    }));
  }
}
