/**
 * Storage utilities for custom prompts and transcription history
 * Uses Raycast LocalStorage API for persistence
 */

import { LocalStorage } from "@raycast/api";
import { CustomPrompt, TranscriptionHistoryEntry } from "../models";

// Storage keys (kept as 'speechly' prefix for consistency)
const PROMPTS_KEY = "speechly-custom-prompts";
const HISTORY_KEY = "speechly-transcription-history";

/**
 * Custom Prompts Storage
 */

export async function getAllCustomPrompts(): Promise<CustomPrompt[]> {
  const data = await LocalStorage.getItem<string>(PROMPTS_KEY);
  if (!data) return [];

  try {
    return JSON.parse(data);
  } catch (error) {
    console.error("Error parsing custom prompts:", error);
    return [];
  }
}

export async function saveCustomPrompt(
  prompt: Omit<CustomPrompt, "id" | "createdAt" | "updatedAt">,
): Promise<CustomPrompt> {
  const prompts = await getAllCustomPrompts();
  const newPrompt: CustomPrompt = {
    ...prompt,
    id: `prompt-${Date.now()}-${Math.random().toString(36).substring(7)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  prompts.push(newPrompt);
  await LocalStorage.setItem(PROMPTS_KEY, JSON.stringify(prompts));
  return newPrompt;
}

export async function updateCustomPrompt(
  id: string,
  updates: Partial<Omit<CustomPrompt, "id" | "createdAt">>,
): Promise<void> {
  const prompts = await getAllCustomPrompts();
  const index = prompts.findIndex((p) => p.id === id);

  if (index === -1) {
    throw new Error("Prompt not found");
  }

  prompts[index] = {
    ...prompts[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  await LocalStorage.setItem(PROMPTS_KEY, JSON.stringify(prompts));
}

export async function deleteCustomPrompt(id: string): Promise<void> {
  const prompts = await getAllCustomPrompts();
  const filtered = prompts.filter((p) => p.id !== id);
  await LocalStorage.setItem(PROMPTS_KEY, JSON.stringify(filtered));
}

export async function getCustomPromptById(id: string): Promise<CustomPrompt | null> {
  const prompts = await getAllCustomPrompts();
  return prompts.find((p) => p.id === id) || null;
}

/**
 * Get all custom prompts organized by category
 */
export async function getCustomPromptsByCategory(): Promise<Map<string, CustomPrompt[]>> {
  const prompts = await getAllCustomPrompts();
  const byCategory = new Map<string, CustomPrompt[]>();

  for (const prompt of prompts) {
    const category = prompt.category || "Uncategorized";
    if (!byCategory.has(category)) {
      byCategory.set(category, []);
    }
    byCategory.get(category)!.push(prompt);
  }

  return byCategory;
}

/**
 * Get all categories used by custom prompts
 */
export async function getCustomCategories(): Promise<string[]> {
  const prompts = await getAllCustomPrompts();
  const categories = new Set<string>();

  for (const prompt of prompts) {
    if (prompt.category) {
      categories.add(prompt.category);
    }
  }

  return Array.from(categories).sort();
}

/**
 * Transcription History Storage
 */

export async function getAllTranscriptionHistory(): Promise<TranscriptionHistoryEntry[]> {
  const data = await LocalStorage.getItem<string>(HISTORY_KEY);
  if (!data) return [];

  try {
    const history = JSON.parse(data);
    // Sort by createdAt descending (newest first)
    return history.sort(
      (a: TranscriptionHistoryEntry, b: TranscriptionHistoryEntry) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  } catch (error) {
    console.error("Error parsing transcription history:", error);
    return [];
  }
}

export async function saveTranscriptionToHistory(
  entry: Omit<TranscriptionHistoryEntry, "id" | "createdAt">,
): Promise<TranscriptionHistoryEntry> {
  const history = await getAllTranscriptionHistory();
  const newEntry: TranscriptionHistoryEntry = {
    ...entry,
    id: `history-${Date.now()}-${Math.random().toString(36).substring(7)}`,
    createdAt: new Date().toISOString(),
  };

  history.unshift(newEntry); // Add to beginning (newest first)

  // Keep only last 100 entries to avoid storage bloat
  const trimmedHistory = history.slice(0, 100);
  await LocalStorage.setItem(HISTORY_KEY, JSON.stringify(trimmedHistory));
  return newEntry;
}

export async function deleteTranscriptionHistoryEntry(id: string): Promise<void> {
  const history = await getAllTranscriptionHistory();
  const filtered = history.filter((h) => h.id !== id);
  await LocalStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
}

export async function clearAllTranscriptionHistory(): Promise<void> {
  await LocalStorage.setItem(HISTORY_KEY, JSON.stringify([]));
}
