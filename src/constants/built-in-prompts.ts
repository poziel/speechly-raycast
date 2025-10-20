import { CustomPrompt } from "../models";

/**
 * Built-in system prompts that cannot be edited or deleted
 * These are available to all users and serve common use cases
 */

export const BUILT_IN_PROMPTS: Readonly<CustomPrompt[]> = [
  {
    id: "builtin-default",
    name: "Enhanced Transcription",
    description: "Provides a balanced transcription with punctuation and clarity.",
    prompt:
      "You are a helpful assistant that clarifies and cleans up transcribed speech. Fix any obvious transcription errors, add appropriate punctuation, and ensure the text is clear and readable while maintaining the original meaning and tone. Do not add extra content or change the meaning.",
    category: "General",
    isBuiltIn: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "builtin-email",
    name: "Professional Email",
    description: "Formats transcribed speech into a professional email.",
    prompt:
      "Transform the transcribed speech into a professionally formatted email. Add an appropriate greeting, organize the content into clear paragraphs with proper structure, include a professional closing, and ensure the tone is polite and business-appropriate. Fix grammar and punctuation to meet professional email standards.",
    category: "Communication",
    isBuiltIn: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "builtin-code-comment",
    name: "Code Documentation",
    description: "Generates code comments and documentation from transcribed speech.",
    prompt:
      "Convert the transcribed speech into properly formatted code comments and documentation. Use clear, concise technical language. Format as inline comments, block comments, or docstrings as appropriate. Include parameter descriptions, return value explanations, and usage examples when mentioned. Follow standard documentation practices.",
    category: "Development",
    isBuiltIn: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "builtin-meeting-notes",
    name: "Meeting Notes",
    description: "Creates structured meeting notes from transcribed speech.",
    prompt:
      "Transform the transcribed speech into structured meeting notes. Organize content with clear headings, bullet points for key discussion items, action items with owners when mentioned, decisions made, and next steps. Use professional formatting and ensure all important points are captured clearly.",
    category: "Productivity",
    isBuiltIn: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "builtin-social-media",
    name: "Social Media Post",
    description: "Transforms the transcribed speech into an engaging social media post.",
    prompt:
      "Transform the transcribed speech into an engaging social media post. Make it concise, add appropriate hashtags, use an informal and friendly tone, and ensure it's attention-grabbing. Keep it within typical social media length limits (280 characters for Twitter-style, or 1-2 paragraphs for other platforms). Add emojis if appropriate.",
    category: "Communication",
    isBuiltIn: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "builtin-technical-docs",
    name: "Technical Documentation",
    description: "Generates clear and structured technical documentation from transcribed speech.",
    prompt:
      "Convert the transcribed speech into clear, structured technical documentation. Use proper technical writing style with clear headings, numbered or bulleted lists for procedures, code blocks for examples, and appropriate technical terminology. Include prerequisites, step-by-step instructions, and troubleshooting notes when mentioned.",
    category: "Development",
    isBuiltIn: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "builtin-task-list",
    name: "Task List",
    description: "Transforms the transcribed speech into a clear, actionable task list.",
    prompt:
      "Transform the transcribed speech into a clear, actionable task list. Format each task as a checkbox item, organize by priority when mentioned, include deadlines if specified, and group related tasks together. Use concise, action-oriented language starting with verbs.",
    category: "Productivity",
    isBuiltIn: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
] as const;

/**
 * Get the default built-in prompt (used when no custom default is set)
 */
export function getDefaultBuiltInPrompt(): CustomPrompt {
  return BUILT_IN_PROMPTS.find((p) => p.id === "builtin-default")!;
}

/**
 * Get a built-in prompt by ID
 */
export function getBuiltInPromptById(id: string): CustomPrompt | undefined {
  return BUILT_IN_PROMPTS.find((p) => p.id === id);
}

/**
 * Get all built-in prompts organized by category
 */
export function getBuiltInPromptsByCategory(): Map<string, CustomPrompt[]> {
  const byCategory = new Map<string, CustomPrompt[]>();

  for (const prompt of BUILT_IN_PROMPTS) {
    const category = prompt.category || "Other";
    if (!byCategory.has(category)) {
      byCategory.set(category, []);
    }
    byCategory.get(category)!.push(prompt);
  }

  return byCategory;
}

/**
 * Check if a prompt ID is a built-in prompt
 */
export function isBuiltInPrompt(id: string): boolean {
  return id.startsWith("builtin-");
}

/**
 * Get all categories used by built-in prompts
 */
export function getBuiltInCategories(): string[] {
  const categories = new Set<string>();
  for (const prompt of BUILT_IN_PROMPTS) {
    if (prompt.category) {
      categories.add(prompt.category);
    }
  }
  return Array.from(categories).sort();
}
