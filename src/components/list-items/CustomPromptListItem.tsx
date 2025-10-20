import { List, ActionPanel, Action, Icon, Color } from "@raycast/api";
import { useState, useEffect } from "react";
import { CustomPrompt } from "../../models";
import { isDefaultPrompt } from "../../utils/default-prompt";

/**
 * Props for the CustomPromptListItem component
 */
export interface CustomPromptListItemProps {
  /**
   * The custom prompt to display
   */
  prompt: CustomPrompt;
  /**
   * Callback when user selects to record with this prompt
   */
  onRecord: (prompt: CustomPrompt) => void;
  /**
   * Callback when user edits this prompt
   */
  onEdit: (prompt: CustomPrompt) => void;
  /**
   * Callback when user deletes this prompt
   */
  onDelete: (prompt: CustomPrompt) => void;
  /**
   * Callback when user sets this prompt as default
   */
  onSetAsDefault: (prompt: CustomPrompt) => void;
  /**
   * Optional callback to refresh the list after default is set
   */
  onRefresh?: () => void;
  /**
   * The current default prompt ID (used to trigger re-checks when default changes)
   */
  currentDefaultId?: string;
}

/**
 * CustomPromptListItem Component
 *
 * Displays a single user-created custom prompt in a list with appropriate visual indicators
 * and full CRUD actions. Custom prompts can be edited, deleted, and set as default.
 *
 * **Visual Indicators:**
 * - Document icon (📄) to indicate custom prompt
 * - Purple "Custom" tag
 * - Green "Default" tag if this prompt is currently the default
 * - Creation date displayed as accessory
 *
 * **Available Actions:**
 * - Record with This Prompt (Enter)
 * - Set as Default Prompt (Cmd+D / Ctrl+D)
 * - Edit Prompt (Cmd+E / Ctrl+E)
 * - Delete Prompt (Cmd+Delete / Ctrl+Delete)
 *
 * **Platform-Specific Shortcuts:**
 * - macOS: Uses Cmd modifier and Delete key
 * - Windows: Uses Ctrl modifier and Delete key
 *
 * @example
 * ```tsx
 * <CustomPromptListItem
 *   prompt={userPrompt}
 *   onRecord={(p) => startRecordingWithPrompt(p)}
 *   onEdit={(p) => openEditForm(p)}
 *   onDelete={(p) => confirmAndDelete(p)}
 *   onSetAsDefault={(p) => setAsDefault(p)}
 *   onRefresh={() => reloadList()}
 * />
 * ```
 *
 * @remarks
 * This component provides full management capabilities for user-created prompts.
 * The default state is checked on mount and updated when the user sets a new default.
 * Unlike built-in prompts, custom prompts can be freely edited and deleted.
 *
 * @see {@link BuiltInPromptListItem} for system-provided prompts
 */
export function CustomPromptListItem({
  prompt,
  onRecord,
  onEdit,
  onDelete,
  onSetAsDefault,
  onRefresh,
  currentDefaultId,
}: CustomPromptListItemProps) {
  const [isDefault, setIsDefault] = useState(false);

  /**
   * Check if this prompt is currently the default
   * Re-checks whenever the current default ID changes
   */
  useEffect(() => {
    isDefaultPrompt(prompt.id).then(setIsDefault);
  }, [prompt.id, currentDefaultId]);

  /**
   * Handle setting this prompt as default
   */
  const handleSetAsDefault = async () => {
    await onSetAsDefault(prompt);
    // The parent will update currentDefaultId, triggering a re-check via useEffect
    if (onRefresh) {
      onRefresh();
    }
  };

  // Build accessories array (tags and info displayed on the right)
  const accessories: List.Item.Accessory[] = [
    { tag: { value: "Custom", color: Color.Purple } },
    ...(isDefault ? [{ tag: { value: "Default", color: Color.Green } }] : []),
  ];

  return (
    <List.Item
      icon={Icon.Document}
      title={prompt.name}
      subtitle={prompt.description}
      detail={<List.Item.Detail markdown={`<code>${prompt.prompt}</code>`} />}
      accessories={accessories}
      actions={
        <ActionPanel>
          <Action title="Record with This Prompt" icon={Icon.Microphone} onAction={() => onRecord(prompt)} />
          <Action
            title="Set as Default Prompt"
            icon={Icon.Star}
            onAction={handleSetAsDefault}
            shortcut={{
              macOS: { modifiers: ["cmd"], key: "d" },
              windows: { modifiers: ["ctrl"], key: "d" },
            }}
          />
          <Action
            title="Edit Prompt"
            icon={Icon.Pencil}
            onAction={() => onEdit(prompt)}
            shortcut={{
              macOS: { modifiers: ["cmd"], key: "e" },
              windows: { modifiers: ["ctrl"], key: "e" },
            }}
          />
          <Action
            title="Delete Prompt"
            icon={Icon.Trash}
            style={Action.Style.Destructive}
            onAction={() => onDelete(prompt)}
            shortcut={{
              macOS: { modifiers: ["cmd"], key: "deleteForward" },
              windows: { modifiers: ["ctrl"], key: "deleteForward" },
            }}
          />
        </ActionPanel>
      }
    />
  );
}
