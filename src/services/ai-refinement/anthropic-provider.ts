import Anthropic from "@anthropic-ai/sdk";
import { BaseRefinementProvider } from "./base-provider";
import { AIRefinementOptions, AIRefinementResult } from "../../models";

/**
 * Anthropic Claude provider for text refinement
 * Uses Claude 3.5 Sonnet for intelligent text refinement
 */
export class AnthropicRefinementProvider extends BaseRefinementProvider {
  name = "Anthropic Claude";
  private apiKey: string;

  constructor(apiKey: string) {
    super();
    this.apiKey = apiKey;
  }

  async refineText(text: string, options?: AIRefinementOptions): Promise<AIRefinementResult> {
    try {
      if (!this.apiKey) {
        throw new Error("Anthropic API key not configured");
      }

      const anthropic = new Anthropic({
        apiKey: this.apiKey,
      });

      console.log("[Anthropic] Refining text with Claude 3.5 Sonnet...");

      const systemPrompt =
        options?.systemPrompt ||
        "You are a helpful assistant that refines and improves transcribed text. Fix grammar, punctuation, and formatting while preserving the original meaning.";

      // Create the message with system prompt and user text
      const message = await anthropic.messages.create({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 4096,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: text,
          },
        ],
      });

      // Extract the refined text from Claude's response
      const refinedText = message.content[0].type === "text" ? message.content[0].text : text;

      console.log(`[Anthropic] Refinement successful: ${refinedText.substring(0, 50)}...`);

      return {
        refinedText: refinedText,
        provider: this.name,
        originalText: text,
      };
    } catch (error) {
      console.error("[Anthropic] Refinement failed:", error);
      throw new Error(`Anthropic Claude refinement failed: ${(error as Error).message}`);
    }
  }

  async validateConfig(): Promise<boolean> {
    return !!this.apiKey && this.apiKey.length > 0;
  }
}
