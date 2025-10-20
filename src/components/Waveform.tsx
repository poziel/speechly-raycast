/**
 * Real-time audio level visualization component
 * Shows current audio level as a simple horizontal meter with visual indicators
 *
 * This replaces the previous ASCII waveform approach with a simpler, more reliable visualization:
 * - Real-time audio level meter (horizontal bar)
 * - Pulsing recording indicator
 * - Dynamic emoji based on volume level
 */

/**
 * Generate markdown for real-time audio level visualization
 * Shows current audio level as a simple horizontal meter with visual indicators
 * @param audioLevels - Array of audio level values
 * @param headerRow - Formatted header row (prompt name and duration)
 */
export function getWaveformMarkdown(audioLevels: number[], headerRow: string): string {
  // Get current audio level (most recent)
  const currentLevel = audioLevels.length > 0 ? audioLevels[audioLevels.length - 1] : 0;

  // Calculate average of recent levels for smoother display
  const recentLevels = audioLevels.slice(-5);
  const avgLevel = recentLevels.length > 0 ? recentLevels.reduce((a, b) => a + b, 0) / recentLevels.length : 0;

  const levelMeter = generateAudioLevelMeter(avgLevel);

  return `${headerRow}<br/><br/>${levelMeter}`.trim();
}

/**
 * Generate a simple horizontal audio level meter
 * Shows current audio intensity as a filled bar
 */
function generateAudioLevelMeter(level: number): string {
  const normalizedLevel = Math.min(100, Math.max(0, level));
  const barLength = 30; // Total bar length
  const filledLength = Math.floor((normalizedLevel / 100) * barLength);
  const emptyLength = barLength - filledLength;

  const filledBar = "█".repeat(filledLength);
  const emptyBar = "░".repeat(emptyLength);

  // Visual emoji based on level
  let emoji = "🔇";
  if (normalizedLevel > 60) {
    emoji = "📢"; // High volume
  } else if (normalizedLevel > 30) {
    emoji = "🔊"; // Medium volume
  } else if (normalizedLevel > 5) {
    emoji = "🔉"; // Low volume
  }

  // Combine emoji with bar
  const percentage = Math.floor(normalizedLevel);
  return `<div align="center"><code>${emoji} ${filledBar}${emptyBar} ${percentage}%</code></div>`.trim();
}
