import OpenAI from "openai";
import { BaseRefinementProvider } from "./base-provider";
import { AIRefinementOptions, AIRefinementResult } from "../../models";

/**
 * OpenAI ChatGPT provider for text refinement
 * Uses GPT-4 or GPT-3.5-turbo for intelligent text processing
 */
export class OpenAIRefinementProvider extends BaseRefinementProvider {
  name = "OpenAI ChatGPT";
  private client: OpenAI;
  private apiKey: string;

  constructor(apiKey: string) {
    super();
    this.apiKey = apiKey;
    this.client = new OpenAI({
      apiKey: this.apiKey,
    });
  }

  /**
   * Refine text using OpenAI's ChatGPT
   */
  async refineText(text: string, options?: AIRefinementOptions): Promise<AIRefinementResult> {
    try {
      const systemPrompt = options?.systemPrompt || this.getDefaultSystemPrompt();
      const temperature = options?.temperature || 0.3; // Lower temperature for more consistent refinement
      const maxTokens = options?.maxTokens || 4000;

      const completion = await this.client.chat.completions.create({
        model: "gpt-4o-mini", // Using gpt-4o-mini for cost-effectiveness and good quality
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
        temperature,
        max_tokens: maxTokens,
      });

      const refinedText = completion.choices[0]?.message?.content || text;

      return {
        refinedText: refinedText.trim(),
        provider: this.name,
        originalText: text,
      };
    } catch (error) {
      console.error("OpenAI refinement error:", error);
      throw new Error(`Failed to refine text with OpenAI: ${(error as Error).message}`);
    }
  }

  /**
   * Validate OpenAI API key
   */
  async validateConfig(): Promise<boolean> {
    try {
      // Test API key with a minimal request
      await this.client.models.list();
      return true;
    } catch (error) {
      console.error("OpenAI config validation failed:", error);
      return false;
    }
  }
}
