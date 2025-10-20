import { Form, ActionPanel, Action, showToast, Toast, popToRoot } from "@raycast/api";
import { useState, useEffect } from "react";
import {
  AI_REFINEMENT_PROVIDERS,
  getSelectedAIRefinementProvider,
  setSelectedAIRefinementProvider,
  getAIRefinementProviderConfig,
  setAIRefinementProviderConfig,
} from "../utils/provider-config";

/**
 * AI Refinement Provider Configuration Form
 * Dynamic configuration interface that adapts based on selected provider
 */
export default function AIRefinementProviderConfig() {
  const [selectedProvider, setSelectedProvider] = useState<string>("openai");
  const [apiKey, setApiKey] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  // Load current configuration
  useEffect(() => {
    async function loadConfig() {
      const provider = await getSelectedAIRefinementProvider();
      setSelectedProvider(provider);

      const config = await getAIRefinementProviderConfig(provider);
      if (config) {
        setApiKey(config.apiKey || "");
        setSelectedModel(config.model || "");
      }

      setIsLoading(false);
    }

    loadConfig();
  }, []);

  // Reload config when provider changes
  useEffect(() => {
    async function loadProviderConfig() {
      const config = await getAIRefinementProviderConfig(selectedProvider);
      if (config) {
        setApiKey(config.apiKey || "");
        setSelectedModel(config.model || "");
      } else {
        setApiKey("");
        setSelectedModel("");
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

      const provider = AI_REFINEMENT_PROVIDERS.find((p) => p.id === selectedProvider);

      // Save provider selection
      await setSelectedAIRefinementProvider(selectedProvider);

      // Save provider config
      await setAIRefinementProviderConfig(selectedProvider, {
        apiKey,
        model: selectedModel || undefined,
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

  const currentProvider = AI_REFINEMENT_PROVIDERS.find((p) => p.id === selectedProvider);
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
        title="AI Refinement Provider"
        value={selectedProvider}
        onChange={setSelectedProvider}
      >
        {AI_REFINEMENT_PROVIDERS.map((provider) => (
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
        text={`Configure ${currentProvider?.name} for AI-powered text refinement`}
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

      <Form.Separator />

      <Form.Description
        title="Documentation"
        text={`Get your ${currentProvider?.name} API key from their developer console`}
      />
    </Form>
  );
}
