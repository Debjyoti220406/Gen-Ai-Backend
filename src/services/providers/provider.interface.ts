export type AiProviderName = "sarvam" | "grok" | "ollama";

export interface AiChatInput {
  provider?: AiProviderName;
  prompt: string;
  images?: string[];
  model?: string;
  systemPrompt?: string;
  temperature?: number;
  topP?: number;
  maxTokens?: number;
  stream?: boolean;
}

export interface AiChatResult {
  reply: string;
  provider: AiProviderName;
  model?: string;
  status: "ok" | "error";
}

export interface ProviderHealthStatus {
  name: AiProviderName;
  displayName: string;
  available: boolean;
  message: string;
}

export interface AiProvider {
  readonly name: AiProviderName;
  readonly displayName: string;
  generate(input: AiChatInput): Promise<AiChatResult>;
  health(): Promise<ProviderHealthStatus>;
}
