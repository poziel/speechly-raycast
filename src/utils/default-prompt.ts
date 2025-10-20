import { LocalStorage } from "@raycast/api";
import { CustomPrompt } from "../models";
import { getDefaultBuiltInPrompt, getBuiltInPromptById } from "../constants/built-in-prompts";
import { getCustomPromptById } from "./storage";

const DEFAULT_PROMPT_KEY = "speechly-default-prompt-id";

/**
 * Get the ID of the user's selected default prompt
 */
export async function getDefaultPromptId(): Promise<string | undefined> {
  return await LocalStorage.getItem<string>(DEFAULT_PROMPT_KEY);
}

/**
 * Set the user's default prompt by ID
 */
export async function setDefaultPromptId(promptId: string): Promise<void> {
  await LocalStorage.setItem(DEFAULT_PROMPT_KEY, promptId);
}

/**
 * Clear the user's default prompt setting (revert to built-in default)
 */
export async function clearDefaultPromptId(): Promise<void> {
  await LocalStorage.removeItem(DEFAULT_PROMPT_KEY);
}

/**
 * Get the actual default prompt object
 * Returns the user's selected default prompt, or the built-in Default prompt if none is set
 */
export async function getDefaultPrompt(): Promise<CustomPrompt> {
  const defaultPromptId = await getDefaultPromptId();

  if (defaultPromptId) {
    // Check if it's a built-in prompt
    const builtInPrompt = getBuiltInPromptById(defaultPromptId);
    if (builtInPrompt) {
      return builtInPrompt;
    }

    // Check if it's a custom prompt
    const customPrompt = await getCustomPromptById(defaultPromptId);
    if (customPrompt) {
      return customPrompt;
    }
  }

  // Fall back to the built-in default prompt
  return getDefaultBuiltInPrompt();
}

/**
 * Check if a prompt is currently set as the default
 */
export async function isDefaultPrompt(promptId: string): Promise<boolean> {
  const defaultId = await getDefaultPromptId();
  if (!defaultId) {
    // No custom default set, check if this is the built-in default
    return promptId === "builtin-default";
  }
  return defaultId === promptId;
}
