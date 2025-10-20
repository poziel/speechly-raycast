import {
  List,
  ActionPanel,
  Action,
  showToast,
  Toast,
  Icon,
  confirmAlert,
  Alert,
  openExtensionPreferences,
  Color,
} from "@raycast/api";
import { useState, useEffect } from "react";
import { getAllCustomPrompts, deleteCustomPrompt } from "./utils/storage";
import { CustomPrompt } from "./models";
import { PromptForm } from "./components/PromptForm";
import { RecordingView } from "./components/RecordingView";
import { BuiltInPromptListItem } from "./components/list-items/BuiltInPromptListItem";
import { CustomPromptListItem } from "./components/list-items/CustomPromptListItem";
import { getBuiltInPromptsByCategory, getDefaultBuiltInPrompt, BUILT_IN_PROMPTS } from "./constants/built-in-prompts";
import { setDefaultPromptId, getDefaultPromptId } from "./utils/default-prompt";

type ViewMode = "list" | "recording" | "addPrompt" | "editPrompt";

export default function RecordWithPrompt() {
  const [customPrompts, setCustomPrompts] = useState<CustomPrompt[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPrompt, setSelectedPrompt] = useState<CustomPrompt | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [editingPrompt, setEditingPrompt] = useState<CustomPrompt | undefined>();
  const [currentDefaultId, setCurrentDefaultId] = useState<string | undefined>();

  useEffect(() => {
    loadPrompts();
    loadDefaultId();
  }, []);

  async function loadDefaultId() {
    const defaultId = await getDefaultPromptId();
    setCurrentDefaultId(defaultId || "builtin-default");
  }

  async function loadPrompts() {
    try {
      const prompts = await getAllCustomPrompts();
      setCustomPrompts(prompts);
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Failed to load prompts",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setIsLoading(false);
    }
  }

  function handleRecordWithPrompt(prompt: CustomPrompt) {
    setSelectedPrompt(prompt);
    setViewMode("recording");
  }

  function handleAddPrompt() {
    setEditingPrompt(undefined);
    setViewMode("addPrompt");
  }

  function handleEditPrompt(prompt: CustomPrompt) {
    setEditingPrompt(prompt);
    setViewMode("editPrompt");
  }

  function handlePromptFormComplete() {
    setViewMode("list");
    setEditingPrompt(undefined);
    loadPrompts();
  }

  function handleRecordingComplete() {
    setSelectedPrompt(null);
    setViewMode("list");
  }

  async function handleDeletePrompt(prompt: CustomPrompt) {
    const confirmed = await confirmAlert({
      title: "Delete Prompt",
      message: `Are you sure you want to delete "${prompt.name}"?`,
      primaryAction: {
        title: "Delete",
        style: Alert.ActionStyle.Destructive,
      },
    });

    if (confirmed) {
      try {
        await deleteCustomPrompt(prompt.id);
        await showToast({
          style: Toast.Style.Success,
          title: "Prompt deleted",
        });
        await loadPrompts();
      } catch (error) {
        await showToast({
          style: Toast.Style.Failure,
          title: "Failed to delete prompt",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  }

  async function handleSetAsDefault(prompt: CustomPrompt) {
    try {
      await setDefaultPromptId(prompt.id);
      setCurrentDefaultId(prompt.id); // Update state to trigger re-checks in list items
      await showToast({
        style: Toast.Style.Success,
        title: "Default prompt updated",
        message: `"${prompt.name}" is now your default prompt for Quick Record`,
      });
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Failed to set default prompt",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // Handle different view modes
  if (viewMode === "recording" && selectedPrompt) {
    return (
      <RecordingView
        promptText={selectedPrompt.prompt}
        promptName={selectedPrompt.name}
        onComplete={handleRecordingComplete}
      />
    );
  }

  if (viewMode === "addPrompt" || viewMode === "editPrompt") {
    return (
      <PromptForm prompt={editingPrompt} onComplete={handlePromptFormComplete} onCancel={() => setViewMode("list")} />
    );
  }

  // Organize prompts by category
  const builtInByCategory = getBuiltInPromptsByCategory();
  const builtIn = getDefaultBuiltInPrompt();
  const customByCategory = new Map<string, CustomPrompt[]>();

  for (const prompt of customPrompts) {
    const category = prompt.category || "Uncategorized";
    if (!customByCategory.has(category)) {
      customByCategory.set(category, []);
    }
    customByCategory.get(category)!.push(prompt);
  }

  // Main list view
  return (
    <List isLoading={isLoading} searchBarPlaceholder="Search prompts...">
      {/* Manage Custom Prompts Section */}
      <List.Item
        icon={Icon.Plus}
        title="Add Custom Prompt"
        subtitle="Create a new refinement prompt"
        actions={
          <ActionPanel>
            <Action title="Add Custom Prompt" icon={Icon.Plus} onAction={handleAddPrompt} />
            <Action title="Open Preferences" icon={Icon.Gear} onAction={openExtensionPreferences} />
          </ActionPanel>
        }
      />

      {/* All Built-in Prompts Section */}
      <List.Section title="Built-in" subtitle={`${BUILT_IN_PROMPTS.length} prompts`}>
        {BUILT_IN_PROMPTS.map((prompt) => (
          <BuiltInPromptListItem
            key={prompt.id}
            prompt={prompt}
            category={prompt.category || "Other"}
            onRecord={handleRecordWithPrompt}
            onSetAsDefault={handleSetAsDefault}
            onRefresh={loadPrompts}
            currentDefaultId={currentDefaultId}
          />
        ))}
      </List.Section>

      {/* Custom Prompts by Category */}
      {Array.from(customByCategory.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([category, prompts]) => (
          <List.Section
            key={`custom-${category}`}
            title={`${category}`}
            subtitle={`${prompts.length} prompt${prompts.length === 1 ? "" : "s"}`}
          >
            {prompts.map((prompt) => (
              <CustomPromptListItem
                key={prompt.id}
                prompt={prompt}
                onRecord={handleRecordWithPrompt}
                onEdit={handleEditPrompt}
                onDelete={handleDeletePrompt}
                onSetAsDefault={handleSetAsDefault}
                onRefresh={loadPrompts}
                currentDefaultId={currentDefaultId}
              />
            ))}
          </List.Section>
        ))}

      {/* Empty State for Custom Prompts */}
      {!isLoading && customPrompts.length === 0 && (
        <List.Section title="Custom Prompts">
          <List.Item
            icon={Icon.Info}
            title="No Custom Prompts Yet"
            subtitle="Create custom prompts to organize your workflow"
            actions={
              <ActionPanel>
                <Action title="Add Custom Prompt" icon={Icon.Plus} onAction={handleAddPrompt} />
                <Action title="Open Preferences" icon={Icon.Gear} onAction={openExtensionPreferences} />
              </ActionPanel>
            }
          />
        </List.Section>
      )}
    </List>
  );
}
