// Provider factory - creates AI provider instances
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGroq } from "@ai-sdk/groq";
import { createOpenAI } from "@ai-sdk/openai";
import type { AIProvider } from "../types/index.js";

export function createAIProvider(provider: AIProvider, apiKey: string) {
    switch (provider) {
        case 'groq':
            return createGroq({ apiKey });
        case 'openai':
            return createOpenAI({ apiKey });
        case 'anthropic':
            return createAnthropic({ apiKey });
        default:
            throw new Error(`Unsupported AI provider: ${provider}`);
    }
}

export default createAIProvider;