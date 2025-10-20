import { Form, ActionPanel, Action, showToast, Toast, popToRoot } from "@raycast/api";
import { useState, useEffect } from "react";
import {
  TRANSCRIPTION_PROVIDERS,
  getSelectedTranscriptionProvider,
  setSelectedTranscriptionProvider,
  getTranscriptionProviderConfig,
  setTranscriptionProviderConfig,
} from "../utils/provider-config";

/**
 * Transcription Provider Configuration Form
 * Dynamic configuration interface that adapts based on selected provider
 */
export default function TranscriptionProviderConfig() {
  const [selectedProvider, setSelectedProvider] = useState<string>("openai");
  const [apiKey, setApiKey] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [azureRegion, setAzureRegion] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  // Load current configuration
  useEffect(() => {
    async function loadConfig() {
      const provider = await getSelectedTranscriptionProvider();
      setSelectedProvider(provider);

      const config = await getTranscriptionProviderConfig(provider);
      if (config) {
        setApiKey(config.apiKey || "");
        setSelectedModel(config.model || "");
        setAzureRegion(config.region || "");
      }

      setIsLoading(false);
    }

    loadConfig();
  }, []);

  // Reload config when provider changes
  useEffect(() => {
    async function loadProviderConfig() {
      const config = await getTranscriptionProviderConfig(selectedProvider);
      if (config) {
        setApiKey(config.apiKey || "");
        setSelectedModel(config.model || "");
        setAzureRegion(config.region || "");
      } else {
        setApiKey("");
        setSelectedModel("");
        setAzureRegion("");
      }
    }

    if (!isLoading) {
      loadProviderConfig();
    }
  }, [selectedProvider, isLoading]);

  async function handleSubmit() {
    try {
      // Validate API key
      if (!apiKey) {
        await showToast({
          style: Toast.Style.Failure,
          title: "API Key Required",
          message: "Please enter an API key for the selected provider",
        });
        return;
      }

      // Validate Azure region if needed
      const provider = TRANSCRIPTION_PROVIDERS.find((p) => p.id === selectedProvider);
      if (provider?.requiresRegion && !azureRegion) {
        await showToast({
          style: Toast.Style.Failure,
          title: "Region Required",
          message: "Azure Speech Services requires a region",
        });
        return;
      }

      // Save provider selection
      await setSelectedTranscriptionProvider(selectedProvider);

      // Save provider config
      await setTranscriptionProviderConfig(selectedProvider, {
        apiKey,
        model: selectedModel || undefined,
        region: azureRegion || undefined,
      });

      await showToast({
        style: Toast.Style.Success,
        title: "Configuration Saved",
        message: `${provider?.name} configured successfully`,
      });

      await popToRoot();
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Failed to Save",
        message: (error as Error).message,
      });
    }
  }

  const currentProvider = TRANSCRIPTION_PROVIDERS.find((p) => p.id === selectedProvider);
  const hasModels = currentProvider && currentProvider.models.length > 0;

  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Save Configuration" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.Dropdown
        id="provider"
        title="Transcription Provider"
        value={selectedProvider}
        onChange={setSelectedProvider}
      >
        {TRANSCRIPTION_PROVIDERS.map((provider) => (
          <Form.Dropdown.Item
            key={provider.id}
            value={provider.id}
            title={provider.name}
            subtitle={provider.description}
          />
        ))}
      </Form.Dropdown>

      <Form.Separator />

      <Form.Description
        title="Provider Details"
        text={`Configure ${currentProvider?.name} for speech-to-text transcription`}
      />

      <Form.PasswordField
        id="apiKey"
        title="API Key"
        placeholder={`Enter your ${currentProvider?.name} API key`}
        value={apiKey}
        onChange={setApiKey}
      />

      {hasModels && (
        <Form.Dropdown id="model" title="Model" value={selectedModel} onChange={setSelectedModel}>
          {currentProvider.models.map((model) => (
            <Form.Dropdown.Item key={model.id} value={model.id} title={model.name} />
          ))}
        </Form.Dropdown>
      )}

      {currentProvider?.requiresRegion && (
        <Form.TextField
          id="region"
          title="Azure Region"
          placeholder="e.g., eastus, westus, westeurope"
          value={azureRegion}
          onChange={setAzureRegion}
        />
      )}

      <Form.Separator />

      <Form.Description
        title="Documentation"
        text={`Get your ${currentProvider?.name} API key from their developer console`}
      />
    </Form>
  );
}
