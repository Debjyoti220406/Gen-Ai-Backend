import { z } from "zod";

export const aiProviderEnum = z.enum(["sarvam", "ollama", "grok"]);

export const aiChatSchema = z.object({
  provider: aiProviderEnum.optional().default("ollama"),
  prompt: z.string().trim().min(1, "Prompt is required"),
  images: z.array(z.string()).optional(),
  model: z.string().trim().optional(),
  systemPrompt: z.string().trim().optional(),
  temperature: z.number().min(0).max(2).optional(),
  topP: z.number().min(0).max(1).optional(),
  maxTokens: z.number().int().positive().optional(),
  stream: z.boolean().optional(),
});

export const aiProviderSchema = z.object({
  provider: aiProviderEnum.optional(),
});

export type AiChatInput = z.infer<typeof aiChatSchema>;
export type AiProviderInput = z.infer<typeof aiProviderSchema>;
export type AiProviderName = z.infer<typeof aiProviderEnum>;
