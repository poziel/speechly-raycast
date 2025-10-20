import { AssemblyAI } from "assemblyai";
import { BaseSpeechProvider } from "./base-provider";
import { TranscriptionResult, TranscriptionOptions } from "../../models";
import { WhisperAPIError } from "../../utils/errors";

/**
 * AssemblyAI speech-to-text provider
 * Uses AssemblyAI's automatic speech recognition API
 */
export class AssemblyAIProvider extends BaseSpeechProvider {
  name = "AssemblyAI";

  /**
   * Transcribe audio file using AssemblyAI API
   */
  async transcribe(audioFilePath: string, options: TranscriptionOptions = {}): Promise<TranscriptionResult> {
    try {
      const apiKey = this.preferences.assemblyaiApiKey;
      if (!apiKey) {
        throw new WhisperAPIError("AssemblyAI API key not configured");
      }

      const client = new AssemblyAI({
        apiKey: apiKey,
      });

      console.log("[AssemblyAI] Uploading and transcribing audio file...");

      // Transcribe the audio file
      const transcript = await client.transcripts.transcribe({
        audio: audioFilePath,
        language_code: options.language || undefined,
        punctuate: true,
        format_text: true,
      });

      if (transcript.status === "error") {
        throw new WhisperAPIError(`AssemblyAI transcription error: ${transcript.error}`);
      }

      if (!transcript.text) {
        throw new WhisperAPIError("Empty transcription from AssemblyAI");
      }

      console.log(`[AssemblyAI] Transcription successful: ${transcript.text.substring(0, 50)}...`);

      // Extract metadata
      const detectedLanguage = transcript.language_code || options.language || "en";
      const duration = (transcript.audio_duration || 0) / 1000; // Convert ms to seconds

      return {
        text: transcript.text,
        language: detectedLanguage,
        duration: duration,
      };
    } catch (error) {
      if (error instanceof WhisperAPIError) {
        throw error;
      }
      throw new WhisperAPIError(`AssemblyAI transcription failed: ${(error as Error).message}`);
    }
  }

  /**
   * Validate AssemblyAI configuration
   */
  validateConfig(): void {
    if (!this.preferences.assemblyaiApiKey) {
      throw new Error("AssemblyAI API key is required");
    }
  }
}
