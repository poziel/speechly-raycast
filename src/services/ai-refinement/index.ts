/**
 * AI Refinement Service
 * Factory pattern for creating text refinement providers
 */

import { TextRefinementProvider, AIRefinementProvider, Preferences } from "../../models";
import { OpenAIRefinementProvider } from "./openai-provider";
import { AnthropicRefinementProvider } from "./anthropic-provider";
import { GoogleRefinementProvider } from "./google-provider";
import { GrokRefinementProvider } from "./grok-provider";

/**
 * Create an AI refinement provider based on user preferences
 */
export function createRefinementProvider(preferences: Preferences): TextRefinementProvider {
  const provider = preferences.aiRefinementProvider || AIRefinementProvider.OPENAI;

  switch (provider) {
    case AIRefinementProvider.OPENAI:
      if (!preferences.openaiApiKey) {
        throw new Error("OpenAI API key is required for text refinement");
      }
      return new OpenAIRefinementProvider(preferences.openaiApiKey);

    case AIRefinementProvider.ANTHROPIC:
      if (!preferences.anthropicApiKey) {
        throw new Error("Anthropic API key is required for text refinement");
      }
      return new AnthropicRefinementProvider(preferences.anthropicApiKey);

    case AIRefinementProvider.GOOGLE:
      if (!preferences.googleApiKey) {
        throw new Error("Google API key is required for text refinement");
      }
      return new GoogleRefinementProvider(preferences.googleApiKey);

    case AIRefinementProvider.GROK:
      if (!preferences.grokApiKey) {
        throw new Error("Grok API key is required for text refinement");
      }
      return new GrokRefinementProvider(preferences.grokApiKey);

    default:
      // Default to OpenAI
      if (!preferences.openaiApiKey) {
        throw new Error("OpenAI API key is required for text refinement");
      }
      return new OpenAIRefinementProvider(preferences.openaiApiKey);
  }
}

// Export providers for direct use if needed
export { OpenAIRefinementProvider } from "./openai-provider";
export { AnthropicRefinementProvider } from "./anthropic-provider";
export { GoogleRefinementProvider } from "./google-provider";
export { GrokRefinementProvider } from "./grok-provider";
export { BaseRefinementProvider } from "./base-provider";
