/**
 * Transcription history entry model for persistent storage
 */
export interface TranscriptionHistoryEntry {
  id: string;
  originalText: string;
  refinedText?: string;
  promptUsed?: string;
  promptName?: string;
  duration: number;
  language?: string;
  createdAt: string;
}
