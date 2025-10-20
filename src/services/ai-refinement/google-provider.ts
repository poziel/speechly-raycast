import { GoogleGenerativeAI } from "@google/generative-ai";
import { BaseRefinementProvider } from "./base-provider";
import { AIRefinementOptions, AIRefinementResult } from "../../models";

/**
 * Google Gemini provider for text refinement
 * Uses Gemini 1.5 Pro for intelligent text refinement
 */
export class GoogleRefinementProvider extends BaseRefinementProvider {
  name = "Google Gemini";
  private apiKey: string;

  constructor(apiKey: string) {
    super();
    this.apiKey = apiKey;
  }

  async refineText(text: string, options?: AIRefinementOptions): Promise<AIRefinementResult> {
    try {
      if (!this.apiKey) {
        throw new Error("Google API key not configured");
      }

      const genAI = new GoogleGenerativeAI(this.apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });

      console.log("[Google Gemini] Refining text with Gemini 1.5 Pro...");

      const systemPrompt =
        options?.systemPrompt ||
        "You are a helpful assistant that refines and improves transcribed text. Fix grammar, punctuation, and formatting while preserving the original meaning.";

      // Create the prompt with system instruction and user text
      const prompt = `${systemPrompt}\n\nPlease refine the following transcribed text:\n\n${text}`;

      const result = await model.generateContent(prompt);
      const response = result.response;
      const refinedText = response.text();

      if (!refinedText) {
        throw new Error("Empty response from Google Gemini");
      }

      console.log(`[Google Gemini] Refinement successful: ${refinedText.substring(0, 50)}...`);

      return {
        refinedText: refinedText,
        provider: this.name,
        originalText: text,
      };
    } catch (error) {
      console.error("[Google Gemini] Refinement failed:", error);
      throw new Error(`Google Gemini refinement failed: ${(error as Error).message}`);
    }
  }

  async validateConfig(): Promise<boolean> {
    return !!this.apiKey && this.apiKey.length > 0;
  }
}
