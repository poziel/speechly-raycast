/**
 * Whisper API error interface
 */
export interface WhisperAPIError {
  message: string;
  type: string;
  code?: string;
}
