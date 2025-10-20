import { AIRefinementOptions } from "./AIRefinementOptions";
import { AIRefinementResult } from "./AIRefinementResult";

/**
 * Base interface for AI text refinement providers
 * Designed for extensibility to support multiple AI services
 */
export interface TextRefinementProvider {
  name: string;
  refineText(text: string, options?: AIRefinementOptions): Promise<AIRefinementResult>;
  validateConfig(): Promise<boolean>;
}
