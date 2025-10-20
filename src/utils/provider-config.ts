import { LocalStorage } from "@raycast/api";

/**
 * Provider configuration storage utilities
 * Stores dynamic provider settings in LocalStorage for flexible multi-provider support
 */

const STORAGE_KEYS = {
  TRANSCRIPTION_PROVIDER: "transcription_provider",
  TRANSCRIPTION_PROVIDER_CONFIGS: "transcription_provider_configs",
  AI_REFINEMENT_PROVIDER: "ai_refinement_provider",
  AI_REFINEMENT_PROVIDER_CONFIGS: "ai_refinement_provider_configs",
};

// Provider configuration interfaces
export interface ProviderConfig {
  apiKey: string;
  model?: string;
  region?: string; // For Azure
  [key: string]: string | undefined;
}

export interface TranscriptionProviderConfig {
  provider: string;
  configs: Record<string, ProviderConfig>;
}

export interface AIRefinementProviderConfig {
  provider: string;
  configs: Record<string, ProviderConfig>;
}

/**
 * Transcription Provider Management
 */

export async function getSelectedTranscriptionProvider(): Promise<string> {
  const provider = await LocalStorage.getItem<string>(STORAGE_KEYS.TRANSCRIPTION_PROVIDER);
  return provider || "openai";
}

export async function setSelectedTranscriptionProvider(provider: string): Promise<void> {
  await LocalStorage.setItem(STORAGE_KEYS.TRANSCRIPTION_PROVIDER, provider);
}

export async function getTranscriptionProviderConfig(provider: string): Promise<ProviderConfig | null> {
  const configsJson = await LocalStorage.getItem<string>(STORAGE_KEYS.TRANSCRIPTION_PROVIDER_CONFIGS);
  if (!configsJson) return null;

  const configs = JSON.parse(configsJson) as Record<string, ProviderConfig>;
  return configs[provider] || null;
}

export async function setTranscriptionProviderConfig(provider: string, config: ProviderConfig): Promise<void> {
  const configsJson = await LocalStorage.getItem<string>(STORAGE_KEYS.TRANSCRIPTION_PROVIDER_CONFIGS);
  const configs = configsJson ? JSON.parse(configsJson) : {};

  configs[provider] = config;

  await LocalStorage.setItem(STORAGE_KEYS.TRANSCRIPTION_PROVIDER_CONFIGS, JSON.stringify(configs));
}

export async function getAllTranscriptionProviderConfigs(): Promise<Record<string, ProviderConfig>> {
  const configsJson = await LocalStorage.getItem<string>(STORAGE_KEYS.TRANSCRIPTION_PROVIDER_CONFIGS);
  return configsJson ? JSON.parse(configsJson) : {};
}

/**
 * AI Refinement Provider Management
 */

export async function getSelectedAIRefinementProvider(): Promise<string> {
  const provider = await LocalStorage.getItem<string>(STORAGE_KEYS.AI_REFINEMENT_PROVIDER);
  return provider || "openai";
}

export async function setSelectedAIRefinementProvider(provider: string): Promise<void> {
  await LocalStorage.setItem(STORAGE_KEYS.AI_REFINEMENT_PROVIDER, provider);
}

export async function getAIRefinementProviderConfig(provider: string): Promise<ProviderConfig | null> {
  const configsJson = await LocalStorage.getItem<string>(STORAGE_KEYS.AI_REFINEMENT_PROVIDER_CONFIGS);
  if (!configsJson) return null;

  const configs = JSON.parse(configsJson) as Record<string, ProviderConfig>;
  return configs[provider] || null;
}

export async function setAIRefinementProviderConfig(provider: string, config: ProviderConfig): Promise<void> {
  const configsJson = await LocalStorage.getItem<string>(STORAGE_KEYS.AI_REFINEMENT_PROVIDER_CONFIGS);
  const configs = configsJson ? JSON.parse(configsJson) : {};

  configs[provider] = config;

  await LocalStorage.setItem(STORAGE_KEYS.AI_REFINEMENT_PROVIDER_CONFIGS, JSON.stringify(configs));
}

export async function getAllAIRefinementProviderConfigs(): Promise<Record<string, ProviderConfig>> {
  const configsJson = await LocalStorage.getItem<string>(STORAGE_KEYS.AI_REFINEMENT_PROVIDER_CONFIGS);
  return configsJson ? JSON.parse(configsJson) : {};
}

/**
 * Provider metadata definitions
 */

export const TRANSCRIPTION_PROVIDERS = [
  {
    id: "openai",
    name: "OpenAI Whisper",
    description: "Most reliable, industry standard",
    requiresApiKey: true,
    models: [
      { id: "whisper-1", name: "Whisper-1 (Recommended)" },
    ],
  },
  {
    id: "deepgram",
    name: "Deepgram",
    description: "Fast & accurate, excellent pricing",
    requiresApiKey: true,
    models: [
      { id: "nova-2", name: "Nova-2 (Recommended)" },
      { id: "whisper-large", name: "Whisper Large" },
    ],
  },
  {
    id: "assemblyai",
    name: "AssemblyAI",
    description: "Great for long-form content",
    requiresApiKey: true,
    models: [],
  },
  {
    id: "groq",
    name: "Groq Whisper",
    description: "Ultra-fast inference",
    requiresApiKey: true,
    models: [
      { id: "whisper-large-v3", name: "Whisper Large v3" },
    ],
  },
  {
    id: "azure",
    name: "Azure Speech Services",
    description: "Enterprise-grade Microsoft solution",
    requiresApiKey: true,
    requiresRegion: true,
    models: [],
  },
];

export const AI_REFINEMENT_PROVIDERS = [
  {
    id: "openai",
    name: "OpenAI ChatGPT",
    description: "Recommended, most versatile",
    requiresApiKey: true,
    models: [
      { id: "gpt-4o", name: "GPT-4o (Recommended)" },
      { id: "gpt-4o-mini", name: "GPT-4o Mini (Faster, Cheaper)" },
      { id: "gpt-4-turbo", name: "GPT-4 Turbo" },
    ],
  },
  {
    id: "anthropic",
    name: "Anthropic Claude",
    description: "Excellent reasoning and writing",
    requiresApiKey: true,
    models: [
      { id: "claude-3-5-sonnet-20241022", name: "Claude 3.5 Sonnet (Recommended)" },
      { id: "claude-3-5-haiku-20241022", name: "Claude 3.5 Haiku (Faster)" },
    ],
  },
  {
    id: "google",
    name: "Google Gemini",
    description: "Powerful multimodal AI",
    requiresApiKey: true,
    models: [
      { id: "gemini-1.5-pro", name: "Gemini 1.5 Pro (Recommended)" },
      { id: "gemini-1.5-flash", name: "Gemini 1.5 Flash (Faster)" },
    ],
  },
  {
    id: "grok",
    name: "Grok (xAI)",
    description: "Latest from xAI",
    requiresApiKey: true,
    models: [
      { id: "grok-beta", name: "Grok Beta" },
    ],
  },
];
