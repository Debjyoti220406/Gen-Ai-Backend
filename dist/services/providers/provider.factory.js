import { GrokProvider } from "./grok.provider.js";
import { OllamaProvider } from "./ollama.provider.js";
import { SarvamProvider } from "./sarvam.provider.js";
export class ProviderFactory {
    static create(providerName) {
        const provider = providerName ?? "ollama";
        return this.providers[provider] ?? this.providers.ollama;
    }
    static list() {
        return Object.values(this.providers).map((provider) => ({
            name: provider.name,
            displayName: provider.displayName,
        }));
    }
}
ProviderFactory.providers = {
    sarvam: new SarvamProvider(),
    grok: new GrokProvider(),
    ollama: new OllamaProvider(),
};
