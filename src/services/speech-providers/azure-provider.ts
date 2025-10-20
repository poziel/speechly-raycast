import * as sdk from "microsoft-cognitiveservices-speech-sdk";
import { BaseSpeechProvider } from "./base-provider";
import { TranscriptionResult, TranscriptionOptions } from "../../models";
import { WhisperAPIError } from "../../utils/errors";

/**
 * Azure Speech Services provider
 * Uses Microsoft Azure's Cognitive Services Speech-to-Text API
 */
export class AzureSpeechProvider extends BaseSpeechProvider {
  name = "Azure Speech";

  /**
   * Transcribe audio file using Azure Speech Services
   */
  async transcribe(audioFilePath: string, options: TranscriptionOptions = {}): Promise<TranscriptionResult> {
    try {
      const apiKey = this.preferences.azureSpeechKey;
      const region = this.preferences.azureSpeechRegion;

      if (!apiKey) {
        throw new WhisperAPIError("Azure Speech API key not configured");
      }

      if (!region) {
        throw new WhisperAPIError("Azure Speech region not configured");
      }

      console.log(`[Azure] Transcribing with region: ${region}`);

      // Configure speech SDK
      const speechConfig = sdk.SpeechConfig.fromSubscription(apiKey, region);

      // Set language if provided
      if (options.language) {
        speechConfig.speechRecognitionLanguage = options.language;
      } else {
        speechConfig.speechRecognitionLanguage = "en-US";
      }

      // Create audio config from file
      const audioConfig = sdk.AudioConfig.fromWavFileInput(require("fs").readFileSync(audioFilePath));

      // Create speech recognizer
      const recognizer = new sdk.SpeechRecognizer(speechConfig, audioConfig);

      // Perform recognition
      const result = await new Promise<sdk.SpeechRecognitionResult>((resolve, reject) => {
        recognizer.recognizeOnceAsync(
          (result) => {
            recognizer.close();
            resolve(result);
          },
          (error) => {
            recognizer.close();
            reject(error);
          },
        );
      });

      if (result.reason === sdk.ResultReason.RecognizedSpeech) {
        console.log(`[Azure] Transcription successful: ${result.text.substring(0, 50)}...`);

        return {
          text: result.text,
          language: options.language || "en-US",
          duration: result.duration / 10000000, // Convert from 100-nanosecond units to seconds
        };
      } else if (result.reason === sdk.ResultReason.NoMatch) {
        throw new WhisperAPIError("Azure Speech: No speech could be recognized");
      } else if (result.reason === sdk.ResultReason.Canceled) {
        const cancellation = sdk.CancellationDetails.fromResult(result);
        throw new WhisperAPIError(`Azure Speech cancelled: ${cancellation.errorDetails}`);
      } else {
        throw new WhisperAPIError(`Azure Speech recognition failed with reason: ${result.reason}`);
      }
    } catch (error) {
      if (error instanceof WhisperAPIError) {
        throw error;
      }
      throw new WhisperAPIError(`Azure Speech transcription failed: ${(error as Error).message}`);
    }
  }

  /**
   * Validate Azure Speech configuration
   */
  validateConfig(): void {
    if (!this.preferences.azureSpeechKey) {
      throw new Error("Azure Speech API key is required");
    }
    if (!this.preferences.azureSpeechRegion) {
      throw new Error("Azure Speech region is required");
    }
  }
}
