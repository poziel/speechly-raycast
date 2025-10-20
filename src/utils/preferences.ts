import { getPreferenceValues } from "@raycast/api";
import { Preferences } from "../models";

/**
 * Custom hook to access extension preferences with type safety
 */
export function usePreferences(): Preferences {
  return getPreferenceValues<Preferences>();
}

/**
 * Get max recording duration in milliseconds
 */
export function getMaxRecordingDuration(preferences: Preferences): number {
  const seconds = parseInt(preferences.maxRecordingDuration || "60", 10);
  return Math.max(1, Math.min(seconds, 300)) * 1000; // Clamp between 1s and 5min
}
