import { BaseSpeechProvider } from "./base-provider";
import { WhisperProvider } from "./whisper-provider";
import { DeepgramProvider } from "./deepgram-provider";
import { AssemblyAIProvider } from "./assemblyai-provider";
import { GroqProvider } from "./groq-provider";
import { AzureSpeechProvider } from "./azure-provider";
import {
  getSelectedTranscriptionProvider,
  getTranscriptionProviderConfig,
} from "../../utils/provider-config";

/**
 * Factory function to create speech provider based on LocalStorage configuration
 * Supports multiple transcription providers with dynamic configuration
 */
export async function createSpeechProvider(): Promise<BaseSpeechProvider> {
  const provider = await getSelectedTranscriptionProvider();
  const config = await getTranscriptionProviderConfig(provider);

  if (!config || !config.apiKey) {
    throw new Error(`No API key configured for ${provider}. Please configure your transcription provider.`);
  }

  // Create a preferences-like object for provider constructors
  const providerPrefs = {
    openaiApiKey: provider === "openai" ? config.apiKey : "",
    deepgramApiKey: provider === "deepgram" ? config.apiKey : "",
    assemblyaiApiKey: provider === "assemblyai" ? config.apiKey : "",
    groqApiKey: provider === "groq" ? config.apiKey : "",
    azureSpeechKey: provider === "azure" ? config.apiKey : "",
    azureSpeechRegion: provider === "azure" ? config.region : "",
    transcriptionProvider: provider,
  };

  switch (provider) {
    case "deepgram":
      return new DeepgramProvider(providerPrefs as any);
    case "assemblyai":
      return new AssemblyAIProvider(providerPrefs as any);
    case "groq":
      return new GroqProvider(providerPrefs as any);
    case "azure":
      return new AzureSpeechProvider(providerPrefs as any);
    case "openai":
    default:
      return new WhisperProvider(config.apiKey);
  }
}

// Export all providers
export { BaseSpeechProvider, WhisperProvider, DeepgramProvider, AssemblyAIProvider, GroqProvider, AzureSpeechProvider };
