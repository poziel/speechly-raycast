import { createReadStream } from "fs";
import Groq from "groq-sdk";
import { BaseSpeechProvider } from "./base-provider";
import { TranscriptionResult, TranscriptionOptions } from "../../models";
import { WhisperAPIError } from "../../utils/errors";

/**
 * Groq Whisper speech-to-text provider
 * Uses Groq's ultra-fast Whisper API implementation
 */
export class GroqProvider extends BaseSpeechProvider {
  name = "Groq Whisper";

  /**
   * Transcribe audio file using Groq Whisper API
   */
  async transcribe(audioFilePath: string, options: TranscriptionOptions = {}): Promise<TranscriptionResult> {
    try {
      const apiKey = this.preferences.groqApiKey;
      if (!apiKey) {
        throw new WhisperAPIError("Groq API key not configured");
      }

      const groq = new Groq({
        apiKey: apiKey,
      });

      console.log("[Groq] Transcribing with Whisper model...");

      // Create file stream
      const file = createReadStream(audioFilePath);

      // Groq uses whisper-large-v3 model
      const transcription = await groq.audio.transcriptions.create({
        file: file,
        model: "whisper-large-v3",
        language: options.language || undefined,
        response_format: "verbose_json",
      });

      if (!transcription.text) {
        throw new WhisperAPIError("Empty transcription from Groq");
      }

      console.log(`[Groq] Transcription successful: ${transcription.text.substring(0, 50)}...`);

      // Extract metadata from verbose_json response
      const detectedLanguage = transcription.language || options.language || "en";
      const duration = transcription.duration || 0;

      return {
        text: transcription.text,
        language: detectedLanguage,
        duration: duration,
      };
    } catch (error) {
      if (error instanceof WhisperAPIError) {
        throw error;
      }
      throw new WhisperAPIError(`Groq transcription failed: ${(error as Error).message}`);
    }
  }

  /**
   * Validate Groq configuration
   */
  validateConfig(): void {
    if (!this.preferences.groqApiKey) {
      throw new Error("Groq API key is required");
    }
  }
}
