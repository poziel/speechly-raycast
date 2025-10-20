/**
 * Custom prompt model for persistent storage
 */
export interface CustomPrompt {
  id: string;
  name: string;
  description?: string;
  prompt: string;
  category?: string;
  isBuiltIn?: boolean;
  createdAt: string;
  updatedAt: string;
}
