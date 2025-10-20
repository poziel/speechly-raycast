import {
  Detail,
  ActionPanel,
  Action,
  showToast,
  Toast,
  Icon,
  popToRoot,
  closeMainWindow,
  openExtensionPreferences,
} from "@raycast/api";
import { useState, useEffect, useRef, useCallback } from "react";
import { RecordingStatus, OutputMode } from "../models";
import { AudioRecorder } from "../services/audio-recorder";
import { createSpeechProvider } from "../services/speech-providers";
import { createRefinementProvider } from "../services/ai-refinement";
import { OutputHandler } from "../services/output-handler";
import { usePreferences, getMaxRecordingDuration } from "../utils/preferences";
import { formatErrorMessage } from "../utils/errors";
import { getWaveformMarkdown } from "./Waveform";
import { saveTranscriptionToHistory } from "../utils/storage";
import TranscriptionProviderConfig from "./TranscriptionProviderConfig";
import AIRefinementProviderConfig from "./AIRefinementProviderConfig";

/**
 * Props for the RecordingView component
 */
export interface RecordingViewProps {
  /**
   * The prompt text to use for AI refinement
   */
  promptText: string;
  /**
   * The name of the prompt being used (for display and history)
   */
  promptName: string;
  /**
   * Whether this is from Quick Record (respects AI refinement toggle) or explicit prompt selection (always applies prompt)
   */
  isQuickRecord?: boolean;
  /**
   * Optional callback when recording is complete
   * Useful for navigating back to a menu after recording
   */
  onComplete?: () => void;
}

/**
 * RecordingView Component
 *
 * Centralized recording interface used by both Quick Record and Record with Prompt commands.
 * Handles the complete recording workflow:
 * - Initializing microphone
 * - Recording audio with real-time waveform visualization
 * - Transcribing via OpenAI Whisper
 * - Refining text with AI using the provided prompt
 * - Outputting to clipboard/cursor based on preferences
 * - Saving to transcription history
 *
 * @example
 * // Quick Record usage
 * <RecordingView
 *   promptText={defaultPrompt.prompt}
 *   promptName={defaultPrompt.name}
 * />
 *
 * @example
 * // Record with Prompt usage
 * <RecordingView
 *   promptText={selectedPrompt.prompt}
 *   promptName={selectedPrompt.name}
 *   onComplete={() => navigateBackToMenu()}
 * />
 */
export function RecordingView({ promptText, promptName, isQuickRecord = false, onComplete }: RecordingViewProps) {
  const preferences = usePreferences();
  const [status, setStatus] = useState<RecordingStatus>(RecordingStatus.INITIALIZING);
  const [duration, setDuration] = useState(0);
  const [audioLevels, setAudioLevels] = useState<number[]>([]);
  const [transcribedText, setTranscribedText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const recorderRef = useRef<AudioRecorder | null>(null);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const maxDuration = getMaxRecordingDuration(preferences);
  const hasStartedRef = useRef(false);

  /**
   * Auto-start recording on component mount
   */
  useEffect(() => {
    if (!hasStartedRef.current) {
      hasStartedRef.current = true;
      startRecording();
    }

    return () => {
      // Cleanup on unmount
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
      if (recorderRef.current) {
        recorderRef.current.cleanup();
      }
    };
  }, []);

  /**
   * Start recording audio
   */
  const startRecording = useCallback(async () => {
    try {
      setStatus(RecordingStatus.INITIALIZING);
      setError(null);
      setDuration(0);
      setAudioLevels([]);
      setTranscribedText("");

      await showToast({
        style: Toast.Style.Animated,
        title: "Initializing microphone",
        message: "Please wait...",
      });

      const recorder = new AudioRecorder({
        enableSilenceDetection: preferences.enableSilenceDetection,
        silenceThreshold: 0.01,
        silenceDuration: 5000,
      });
      recorderRef.current = recorder;

      recorder.onAudioLevel((levels) => {
        setAudioLevels(levels);
      });

      if (preferences.enableSilenceDetection) {
        recorder.onSilence(() => {
          stopRecording();
          showToast({
            style: Toast.Style.Animated,
            title: "Silence detected",
            message: "Processing transcription...",
          });
        });
      }

      const initTimeoutSeconds = parseInt(preferences.microphoneInitTimeout || "10", 10);
      const initTimeoutMs = Math.max(1000, Math.min(25000, initTimeoutSeconds * 1000));

      await recorder.startRecording(initTimeoutMs);

      setStatus(RecordingStatus.RECORDING);

      durationIntervalRef.current = setInterval(() => {
        const currentDuration = recorder.getDuration();
        setDuration(currentDuration);

        if (currentDuration >= maxDuration) {
          stopRecording();
          showToast({
            style: Toast.Style.Animated,
            title: "Max duration reached",
            message: "Processing transcription...",
          });
        }
      }, 100);

      await showToast({
        style: Toast.Style.Success,
        title: "Recording started",
      });
    } catch (err) {
      const errorMessage = formatErrorMessage(err);
      setError(errorMessage);
      setStatus(RecordingStatus.ERROR);

      await showToast({
        style: Toast.Style.Failure,
        title: "Recording failed",
        message: errorMessage,
      });
    }
  }, [
    maxDuration,
    preferences.enableSilenceDetection,
    preferences.microphoneInitTimeout,
    preferences.pauseMediaOnRecord,
    promptName,
  ]);

  /**
   * Stop recording and process transcription
   */
  const stopRecording = useCallback(async () => {
    if (!recorderRef.current) return;

    try {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
        durationIntervalRef.current = null;
      }

      setStatus(RecordingStatus.PROCESSING);

      await showToast({
        style: Toast.Style.Animated,
        title: "Processing",
        message: "Transcribing audio...",
      });

      const audioFilePath = await recorderRef.current.stopRecording();

      const provider = createSpeechProvider(preferences);
      const result = await provider.transcribe(audioFilePath, {
        language: preferences.language,
        model: preferences.whisperModel,
      });

      let finalText = result.text;

      // Apply prompt refinement
      // Explicit prompt selection always applies, Quick Record respects the AI refinement toggle
      const shouldApplyRefinement = !isQuickRecord || preferences.enableAiRefinement;

      if (shouldApplyRefinement) {
        try {
          await showToast({
            style: Toast.Style.Animated,
            title: "Refining text",
            message: `Applying "${promptName}"...`,
          });

          const refinementProvider = createRefinementProvider(preferences);
          const refinementResult = await refinementProvider.refineText(result.text, {
            systemPrompt: promptText,
          });

          finalText = refinementResult.refinedText;
        } catch (refinementError) {
          console.error("Refinement failed:", refinementError);
          await showToast({
            style: Toast.Style.Failure,
            title: "Refinement failed",
            message: "Using original transcription",
          });
        }
      }

      setTranscribedText(finalText);

      // Save to history
      await saveTranscriptionToHistory({
        originalText: result.text,
        refinedText: finalText,
        promptUsed: promptText,
        promptName: promptName,
        duration: recorderRef.current.getDuration(),
        language: result.language,
      });

      // Handle output
      const outputHandler = new OutputHandler();
      const outputMode = preferences.outputMode as OutputMode;
      await outputHandler.handleOutput(finalText, outputMode);

      setStatus(RecordingStatus.COMPLETED);

      recorderRef.current.cleanup();
      recorderRef.current = null;

      await showToast({
        style: Toast.Style.Success,
        title: "Transcription complete",
        message: "Text refined and output successful",
      });

      // Auto-close if output mode involves pasting
      if (outputMode === OutputMode.CURSOR || outputMode === OutputMode.BOTH) {
        await popToRoot({ clearSearchBar: false });
        await closeMainWindow();
      }
    } catch (err) {
      const errorMessage = formatErrorMessage(err);
      setError(errorMessage);
      setStatus(RecordingStatus.ERROR);

      await showToast({
        style: Toast.Style.Failure,
        title: "Transcription failed",
        message: errorMessage,
      });

      if (recorderRef.current) {
        recorderRef.current.cleanup();
        recorderRef.current = null;
      }
    }
  }, [preferences, promptText, promptName, isQuickRecord]);

  /**
   * Reset and start a new recording
   */
  const reset = useCallback(() => {
    setStatus(RecordingStatus.IDLE);
    setDuration(0);
    setAudioLevels([]);
    setTranscribedText("");
    setError(null);
    setIsPaused(false);

    setTimeout(() => {
      startRecording();
    }, 100);
  }, [startRecording]);

  /**
   * Pause the current recording
   */
  const handlePause = useCallback(async () => {
    if (!recorderRef.current || isPaused) return;

    try {
      // Pause the interval
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
        durationIntervalRef.current = null;
      }

      // Pause recording
      await recorderRef.current.pauseRecording();

      setIsPaused(true);
      setStatus(RecordingStatus.PAUSED);

      await showToast({
        style: Toast.Style.Success,
        title: "Recording paused",
        message: "Press Ctrl+Enter to resume",
      });
    } catch (error) {
      const errorMessage = formatErrorMessage(error);
      await showToast({
        style: Toast.Style.Failure,
        title: "Failed to pause",
        message: errorMessage,
      });
    }
  }, [isPaused]);

  /**
   * Resume the paused recording
   */
  const handleResume = useCallback(async () => {
    if (!recorderRef.current || !isPaused) return;

    try {
      // Resume recording
      await recorderRef.current.resumeRecording();

      setIsPaused(false);
      setStatus(RecordingStatus.RECORDING);

      // Restart duration interval
      durationIntervalRef.current = setInterval(() => {
        const currentDuration = recorderRef.current?.getDuration() || 0;
        setDuration(currentDuration);

        if (currentDuration >= maxDuration) {
          stopRecording();
          showToast({
            style: Toast.Style.Animated,
            title: "Max duration reached",
            message: "Processing transcription...",
          });
        }
      }, 100);

      await showToast({
        style: Toast.Style.Success,
        title: "Recording resumed",
        message: "Press Enter to stop",
      });
    } catch (error) {
      const errorMessage = formatErrorMessage(error);
      await showToast({
        style: Toast.Style.Failure,
        title: "Failed to resume",
        message: errorMessage,
      });
    }
  }, [isPaused, maxDuration, stopRecording]);

  /**
   * Format the current duration into a human-readable string
   */
  const seconds = Math.floor(duration / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  const formattedDuration = `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;

  /**
   * Build header row with prompt name (left) and timer (right)
   */
  const headerRow = promptName
    ? `<div align="right"><b>${promptName}</b> — <i>${formattedDuration}</i></div>`
    : `<div align="right"><i align="right">${formattedDuration}</i></div>`;

  /**
   * Generate markdown content based on current status
   */
  const markdown = (() => {
    switch (status) {
      case RecordingStatus.INITIALIZING:
        return `<br/><br/><div align="center">Initializing...</div>`.trim();
      case RecordingStatus.RECORDING:
        const silenceInfo = preferences.enableSilenceDetection
          ? "<br/><br/><i>Auto-stop enabled: Recording will stop after 5 seconds of silence</i>"
          : "";
        return `${getWaveformMarkdown(audioLevels, headerRow)}${silenceInfo}`;
      case RecordingStatus.PAUSED:
        return `${headerRow}<br/><br/><div align="center"><code>⏸️ PAUSED ⏸️</code></div><br/><br/><div><i>Press <code>Ctrl+Enter</code> to resume</i></div>`.trim();
      case RecordingStatus.PROCESSING:
        return `<div align="center">Transcribing your audio using OpenAI Whisper...<br/><br/><i>Please wait...</i></div>`.trim();
      case RecordingStatus.COMPLETED:
        return `<div align="center">Transcription Complete</div><code>${transcribedText}</code><br/><br/><div align="center"><i>Prompt Applied: ${promptName}</i></div>`.trim();
      case RecordingStatus.ERROR:
        return `<div align="center">Error</div><br/><div align="center">${error}</div><br/><div align="center">Please try again or check your settings.</div>`.trim();
      default:
        return "";
    }
  })();

  /**
   * Generate action panel based on current status
   */
  const actions = (() => {
    switch (status) {
      case RecordingStatus.RECORDING:
        return (
          <ActionPanel>
            <Action title="Stop Recording" icon={Icon.Stop} onAction={stopRecording} />
            <Action
              title="Pause Recording"
              icon={Icon.Pause}
              onAction={handlePause}
              shortcut={{
                windows: { modifiers: ["ctrl"], key: "return" },
                macOS: { modifiers: ["cmd"], key: "return" },
              }}
            />
            <Action title="Open Preferences" icon={Icon.Gear} onAction={openExtensionPreferences} />
          </ActionPanel>
        );
      case RecordingStatus.PAUSED:
        return (
          <ActionPanel>
            <Action title="Finish Recording" icon={Icon.Stop} onAction={stopRecording} />
            <Action
              title="Resume Recording"
              icon={Icon.Play}
              onAction={handleResume}
              shortcut={{
                windows: { modifiers: ["ctrl"], key: "return" },
                macOS: { modifiers: ["cmd"], key: "return" },
              }}
            />
            <Action title="Open Preferences" icon={Icon.Gear} onAction={openExtensionPreferences} />
          </ActionPanel>
        );
      case RecordingStatus.PROCESSING:
        return <ActionPanel />;
      case RecordingStatus.COMPLETED:
        return (
          <ActionPanel>
            <Action title="Record Again" icon={Icon.Microphone} onAction={reset} />
            <Action.CopyToClipboard title="Copy Transcription" content={transcribedText} />
            {onComplete && <Action title="Back to Menu" icon={Icon.ArrowLeft} onAction={onComplete} />}
            <ActionPanel.Section title="Configuration">
              <Action.Push
                title="Configure Transcription Provider"
                icon={Icon.Cog}
                target={<TranscriptionProviderConfig />}
                shortcut={{ modifiers: ["cmd"], key: "t" }}
              />
              <Action.Push
                title="Configure AI Refinement Provider"
                icon={Icon.Wand}
                target={<AIRefinementProviderConfig />}
                shortcut={{ modifiers: ["cmd"], key: "a" }}
              />
            </ActionPanel.Section>
            <ActionPanel.Section>
              <Action title="Open Preferences" icon={Icon.Gear} onAction={openExtensionPreferences} />
            </ActionPanel.Section>
          </ActionPanel>
        );
      case RecordingStatus.ERROR:
        return (
          <ActionPanel>
            <Action title="Try Again" icon={Icon.RotateClockwise} onAction={reset} />
            {onComplete && <Action title="Back to Menu" icon={Icon.ArrowLeft} onAction={onComplete} />}
            <ActionPanel.Section title="Configuration">
              <Action.Push
                title="Configure Transcription Provider"
                icon={Icon.Cog}
                target={<TranscriptionProviderConfig />}
                shortcut={{ modifiers: ["cmd"], key: "t" }}
              />
              <Action.Push
                title="Configure AI Refinement Provider"
                icon={Icon.Wand}
                target={<AIRefinementProviderConfig />}
                shortcut={{ modifiers: ["cmd"], key: "a" }}
              />
            </ActionPanel.Section>
            <ActionPanel.Section>
              <Action title="Open Preferences" icon={Icon.Gear} onAction={openExtensionPreferences} />
            </ActionPanel.Section>
          </ActionPanel>
        );
      default:
        return <ActionPanel />;
    }
  })();

  return <Detail markdown={markdown} actions={actions} isLoading={status === RecordingStatus.INITIALIZING} />;
}
