import { showToast, Toast, Detail } from "@raycast/api";
import { useState, useEffect } from "react";
import { getDefaultPrompt } from "./utils/default-prompt";
import { formatErrorMessage } from "./utils/errors";
import { RecordingView } from "./components/RecordingView";

/**
 * Quick Record Command
 *
 * Instantly starts recording with the user's default prompt.
 * No menu navigation required - immediate access to recording.
 *
 * This command provides the fastest workflow for frequent transcription users
 * by eliminating the need to select a prompt each time.
 *
 * @example
 * User sets "Professional Email" as default prompt
 * User triggers Quick Record hotkey
 * Recording starts immediately using "Professional Email" prompt
 * User presses Enter to stop
 * Transcription is refined and output automatically
 */
export default function QuickRecord() {
  const [promptText, setPromptText] = useState<string | null>(null);
  const [promptName, setPromptName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDefaultPrompt();
  }, []);

  async function loadDefaultPrompt() {
    try {
      const defaultPrompt = await getDefaultPrompt();
      setPromptText(defaultPrompt.prompt);
      setPromptName(defaultPrompt.name);
    } catch (err) {
      const errorMessage = formatErrorMessage(err);
      setError(errorMessage);
      await showToast({
        style: Toast.Style.Failure,
        title: "Failed to load default prompt",
        message: errorMessage,
      });
    }
  }

  // Show error state if loading failed
  if (error) {
    return <Detail markdown={`# ❌ Error\n\n${error}\n\n---\n\nPlease check your settings and try again.`} />;
  }

  // Show loading state while fetching default prompt
  if (!promptText || !promptName) {
    return <Detail markdown="Loading default prompt..." isLoading={true} />;
  }

  // Render the shared RecordingView component
  return <RecordingView promptText={promptText} promptName={promptName} isQuickRecord={true} />;
}
