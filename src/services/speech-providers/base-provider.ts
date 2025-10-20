import { SpeechToTextProvider, TranscriptionResult, TranscriptionOptions } from "../../models";

/**
 * Abstract base class for speech-to-text providers
 * Implements the Strategy pattern for easy provider swapping
 */
export abstract class BaseSpeechProvider implements SpeechToTextProvider {
  abstract readonly name: string;

  /**
   * Transcribe audio file to text
   */
  abstract transcribe(audioFilePath: string, options?: TranscriptionOptions): Promise<TranscriptionResult>;

  /**
   * Validate provider configuration
   */
  abstract validateConfig(): Promise<boolean>;

  /**
   * Get provider display name
   */
  getDisplayName(): string {
    return this.name;
  }
}
