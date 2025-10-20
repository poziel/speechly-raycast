import { OutputMode } from "./OutputMode";

/**
 * User preferences configuration
 */
export interface Preferences {
  openaiApiKey: string;
  outputMode: OutputMode;
  whisperModel: string;
  language?: string;
  maxRecordingDuration: string;
  microphoneInitTimeout: string;
  enableSilenceDetection: boolean;
  pauseMediaOnRecord: boolean;
  // Transcription provider selection
  transcriptionProvider?: string;
  // AI Refinement settings
  enableAiRefinement: boolean;
  aiRefinementProvider: string;
  aiRefinementPrompt: string;
  // Transcription provider API keys
  deepgramApiKey?: string;
  assemblyaiApiKey?: string;
  groqApiKey?: string;
  azureSpeechKey?: string;
  azureSpeechRegion?: string;
  // AI refinement provider API keys
  anthropicApiKey?: string;
  googleApiKey?: string;
}
