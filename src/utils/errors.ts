/**
 * Custom error classes for better error handling
 */

export class MicrophoneAccessError extends Error {
  constructor(message = "Microphone access denied. Please grant microphone permissions.") {
    super(message);
    this.name = "MicrophoneAccessError";
  }
}

export class WhisperAPIError extends Error {
  constructor(
    message: string,
    public code?: string,
    public type?: string,
  ) {
    super(message);
    this.name = "WhisperAPIError";
  }
}

export class RecordingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RecordingError";
  }
}

export class OutputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OutputError";
  }
}

/**
 * Format error message for user display
 */
export function formatErrorMessage(error: unknown): string {
  if (error instanceof MicrophoneAccessError) {
    return "Microphone access denied. Please check your system permissions.";
  }

  if (error instanceof WhisperAPIError) {
    if (error.code === "invalid_api_key") {
      return "Invalid OpenAI API key. Please update it in preferences.";
    }
    if (error.type === "insufficient_quota") {
      return "OpenAI API quota exceeded. Please check your account.";
    }
    return `Whisper API error: ${error.message}`;
  }

  if (error instanceof RecordingError) {
    return `Recording error: ${error.message}`;
  }

  if (error instanceof OutputError) {
    return `Output error: ${error.message}`;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "An unknown error occurred";
}
