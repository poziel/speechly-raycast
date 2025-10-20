import { Form, ActionPanel, Action, showToast, Toast } from "@raycast/api";
import { useState, useEffect } from "react";
import { saveCustomPrompt, updateCustomPrompt } from "../utils/storage";
import { CustomPrompt } from "../models";

export interface PromptFormProps {
  /**
   * Existing prompt to edit (undefined for create mode)
   */
  prompt?: CustomPrompt;
  /**
   * Callback when prompt is saved successfully
   */
  onComplete: () => void;
  /**
   * Callback when form is cancelled
   */
  onCancel?: () => void;
}

/**
 * Reusable form component for creating and editing custom prompts
 * Can be used in both standalone command and as sub-view
 */
export function PromptForm({ prompt, onComplete, onCancel }: PromptFormProps) {
  const isEditMode = !!prompt;
  const isBuiltIn = prompt?.isBuiltIn || false;

  const [name, setName] = useState("");
  const [promptText, setPromptText] = useState("");
  const [category, setCategory] = useState("");
  const [nameError, setNameError] = useState<string | undefined>();
  const [promptError, setPromptError] = useState<string | undefined>();

  // Pre-fill form if editing
  useEffect(() => {
    if (prompt) {
      setName(prompt.name);
      setPromptText(prompt.prompt);
      setCategory(prompt.category || "");
    }
  }, [prompt]);

  async function handleSubmit() {
    // Prevent editing built-in prompts
    if (isBuiltIn) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Cannot modify built-in prompt",
        message: "Built-in prompts cannot be edited. Create a custom prompt instead.",
      });
      return;
    }

    // Validation
    if (!name.trim()) {
      setNameError("Name is required");
      return;
    }

    if (!promptText.trim()) {
      setPromptError("Prompt text is required");
      return;
    }

    try {
      await showToast({
        style: Toast.Style.Animated,
        title: isEditMode ? "Updating prompt..." : "Saving prompt...",
      });

      if (isEditMode && prompt) {
        // Update existing prompt
        await updateCustomPrompt(prompt.id, {
          name: name.trim(),
          prompt: promptText.trim(),
          category: category.trim() || undefined,
        });
      } else {
        // Create new prompt
        await saveCustomPrompt({
          name: name.trim(),
          prompt: promptText.trim(),
          category: category.trim() || undefined,
        });
      }

      await showToast({
        style: Toast.Style.Success,
        title: isEditMode ? "Prompt updated" : "Prompt saved",
        message: `"${name}" has been ${isEditMode ? "updated" : "saved"} successfully`,
      });

      onComplete();
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: isEditMode ? "Failed to update prompt" : "Failed to save prompt",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  const actions = (
    <ActionPanel>
      <Action.SubmitForm title={isEditMode ? "Update Prompt" : "Save Prompt"} onSubmit={handleSubmit} />
      {onCancel && <Action title="Cancel" onAction={onCancel} shortcut={{ modifiers: ["cmd"], key: "escape" }} />}
    </ActionPanel>
  );

  return (
    <Form navigationTitle={isEditMode ? "Edit Custom Prompt" : "Add Custom Prompt"} actions={actions}>
      <Form.TextField
        id="name"
        title="Prompt Name"
        placeholder="e.g., Meeting Notes, Email Draft, Blog Post"
        value={name}
        onChange={(newValue) => {
          setName(newValue);
          if (newValue.trim()) {
            setNameError(undefined);
          }
        }}
        error={nameError}
      />

      <Form.TextField
        id="category"
        title="Category"
        placeholder="e.g., Productivity, Communication, Development (optional)"
        value={category}
        onChange={setCategory}
        info="Organize your prompts by category for easier discovery"
      />

      <Form.TextArea
        id="prompt"
        title="Prompt Text"
        placeholder="Enter the system prompt that will be used to refine your transcribed text..."
        value={promptText}
        onChange={(newValue) => {
          setPromptText(newValue);
          if (newValue.trim()) {
            setPromptError(undefined);
          }
        }}
        error={promptError}
        enableMarkdown
      />

      <Form.Description
        title="Info"
        text="This prompt will be used to refine your speech-to-text transcriptions. It guides the AI on how to improve and format your transcribed text."
      />
    </Form>
  );
}
