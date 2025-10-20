/**
 * Transcription result from speech-to-text provider
 */
export interface TranscriptionResult {
  text: string;
  language?: string;
  duration?: number;
}
