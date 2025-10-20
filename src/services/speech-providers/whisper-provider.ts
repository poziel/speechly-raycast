import OpenAI from "openai";
import { createReadStream } from "fs";
import { BaseSpeechProvider } from "./base-provider";
import { TranscriptionResult, TranscriptionOptions } from "../../models";
import { WhisperAPIError } from "../../utils/errors";

/**
 * OpenAI Whisper speech-to-text provider
 */
export class WhisperProvider extends BaseSpeechProvider {
  readonly name = "OpenAI Whisper";
  private client: OpenAI;

  constructor(private apiKey: string) {
    super();
    this.client = new OpenAI({ apiKey });
  }

  /**
   * Transcribe audio using OpenAI Whisper API
   */
  async transcribe(audioFilePath: string, options: TranscriptionOptions = {}): Promise<TranscriptionResult> {
    try {
      const audioStream = createReadStream(audioFilePath);

      const transcription = await this.client.audio.transcriptions.create({
        file: audioStream,
        model: options.model || "whisper-1",
        language: options.language,
        prompt: options.prompt,
        response_format: "verbose_json",
      });

      return {
        text: transcription.text,
        language: transcription.language,
        duration: transcription.duration,
      };
    } catch (error) {
      if (error instanceof OpenAI.APIError) {
        throw new WhisperAPIError(error.message, error.code, error.type);
      }
      throw new WhisperAPIError(`Transcription failed: ${(error as Error).message}`);
    }
  }

  /**
   * Validate API key by making a test request
   */
  async validateConfig(): Promise<boolean> {
    try {
      // Try to list models to validate API key
      await this.client.models.list();
      return true;
    } catch (error) {
      if (error instanceof OpenAI.APIError && error.code === "invalid_api_key") {
        throw new WhisperAPIError("Invalid OpenAI API key", "invalid_api_key");
      }
      return false;
    }
  }
}
