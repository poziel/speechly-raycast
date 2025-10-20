/**
 * Options for AI text refinement
 */
export interface AIRefinementOptions {
  systemPrompt: string;
  temperature?: number;
  maxTokens?: number;
}
