import { createReadStream } from "fs";
import { createClient } from "@deepgram/sdk";
import { BaseSpeechProvider } from "./base-provider";
import { TranscriptionResult, TranscriptionOptions } from "../../models";
import { WhisperAPIError } from "../../utils/errors";

/**
 * Deepgram speech-to-text provider
 * Uses Deepgram's Nova-2 or Whisper models for transcription
 */
export class DeepgramProvider extends BaseSpeechProvider {
  name = "Deepgram";

  /**
   * Transcribe audio file using Deepgram API
   */
  async transcribe(audioFilePath: string, options: TranscriptionOptions = {}): Promise<TranscriptionResult> {
    try {
      const apiKey = this.preferences.deepgramApiKey;
      if (!apiKey) {
        throw new WhisperAPIError("Deepgram API key not configured");
      }

      const deepgram = createClient(apiKey);

      // Read the audio file
      const audioStream = createReadStream(audioFilePath);

      // Choose model: whisper-large or nova-2
      const model = options.model === "whisper-1" ? "whisper-large" : "nova-2";

      console.log(`[Deepgram] Transcribing with model: ${model}`);

      // Transcribe using Deepgram
      const { result, error } = await deepgram.listen.prerecorded.transcribeFile(audioStream, {
        model: model,
        language: options.language || undefined,
        smart_format: true,
        punctuate: true,
        utterances: false,
      });

      if (error) {
        throw new WhisperAPIError(`Deepgram API error: ${error.message}`);
      }

      if (!result || !result.results || !result.results.channels || result.results.channels.length === 0) {
        throw new WhisperAPIError("No transcription result returned from Deepgram");
      }

      const transcript = result.results.channels[0].alternatives[0].transcript;

      if (!transcript) {
        throw new WhisperAPIError("Empty transcription from Deepgram");
      }

      // Extract metadata
      const detectedLanguage = result.results.channels[0].detected_language || options.language || "en";
      const duration = result.metadata?.duration || 0;

      console.log(`[Deepgram] Transcription successful: ${transcript.substring(0, 50)}...`);

      return {
        text: transcript,
        language: detectedLanguage,
        duration: duration,
      };
    } catch (error) {
      if (error instanceof WhisperAPIError) {
        throw error;
      }
      throw new WhisperAPIError(`Deepgram transcription failed: ${(error as Error).message}`);
    }
  }

  /**
   * Validate Deepgram configuration
   */
  validateConfig(): void {
    if (!this.preferences.deepgramApiKey) {
      throw new Error("Deepgram API key is required");
    }
  }
}
