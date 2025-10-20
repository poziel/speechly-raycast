import { TranscriptionResult } from "./TranscriptionResult";
import { TranscriptionOptions } from "./TranscriptionOptions";

/**
 * Base interface for speech-to-text providers
 * Designed for extensibility to support multiple providers
 */
export interface SpeechToTextProvider {
  name: string;
  transcribe(audioFilePath: string, options?: TranscriptionOptions): Promise<TranscriptionResult>;
  validateConfig(): Promise<boolean>;
}
