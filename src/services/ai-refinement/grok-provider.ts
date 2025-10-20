import OpenAI from "openai";
import { BaseRefinementProvider } from "./base-provider";
import { AIRefinementOptions, AIRefinementResult } from "../../models";

/**
 * Grok (xAI) provider for text refinement
 * Uses Grok's OpenAI-compatible API for intelligent text refinement
 */
export class GrokRefinementProvider extends BaseRefinementProvider {
  name = "Grok (xAI)";
  private apiKey: string;

  constructor(apiKey: string) {
    super();
    this.apiKey = apiKey;
  }

  async refineText(text: string, options?: AIRefinementOptions): Promise<AIRefinementResult> {
    try {
      if (!this.apiKey) {
        throw new Error("Grok API key not configured");
      }

      // Grok uses OpenAI-compatible API
      const client = new OpenAI({
        apiKey: this.apiKey,
        baseURL: "https://api.x.ai/v1",
      });

      console.log("[Grok] Refining text with Grok...");

      const systemPrompt =
        options?.systemPrompt ||
        "You are a helpful assistant that refines and improves transcribed text. Fix grammar, punctuation, and formatting while preserving the original meaning.";

      const completion = await client.chat.completions.create({
        model: "grok-beta",
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: text,
          },
        ],
        temperature: 0.7,
        max_tokens: 4096,
      });

      const refinedText = completion.choices[0]?.message?.content;

      if (!refinedText) {
        throw new Error("Empty response from Grok");
      }

      console.log(`[Grok] Refinement successful: ${refinedText.substring(0, 50)}...`);

      return {
        refinedText: refinedText,
        provider: this.name,
        originalText: text,
      };
    } catch (error) {
      console.error("[Grok] Refinement failed:", error);
      throw new Error(`Grok refinement failed: ${(error as Error).message}`);
    }
  }

  async validateConfig(): Promise<boolean> {
    return !!this.apiKey && this.apiKey.length > 0;
  }
}
