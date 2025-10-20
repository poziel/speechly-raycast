import { List, ActionPanel, Action, Icon, Color } from "@raycast/api";
import { useState, useEffect } from "react";
import { CustomPrompt } from "../../models";
import { isDefaultPrompt } from "../../utils/default-prompt";

/**
 * Props for the BuiltInPromptListItem component
 */
export interface BuiltInPromptListItemProps {
  /**
   * The built-in prompt to display
   */
  prompt: CustomPrompt;
  /**
   * The category of the prompt
   */
  category: string;
  /**
   * Callback when user selects to record with this prompt
   */
  onRecord: (prompt: CustomPrompt) => void;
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
 * BuiltInPromptListItem Component
 *
 * Displays a single built-in (system) prompt in a list with appropriate visual indicators
 * and actions. Built-in prompts cannot be edited or deleted but can be set as default.
 *
 * **Visual Indicators:**
 * - Star icon (P) to indicate system prompt
 * - Blue "Built-in" tag
 * - Green "Default" tag if this prompt is currently the default
 * - Tags displayed as accessories for additional context
 *
 * **Available Actions:**
 * - Record with This Prompt (Enter)
 * - Set as Default Prompt (Cmd+D / Ctrl+D)
 *
 * **Platform-Specific Shortcuts:**
 * - macOS: Uses Cmd modifier
 * - Windows: Uses Ctrl modifier
 *
 * @example
 * ```tsx
 * <BuiltInPromptListItem
 *   prompt={builtInPrompt}
 *   onRecord={(p) => startRecordingWithPrompt(p)}
 *   onSetAsDefault={(p) => setAsDefault(p)}
 *   onRefresh={() => reloadList()}
 * />
 * ```
 *
 * @remarks
 * This component checks if the prompt is currently set as default on mount and updates
 * the display accordingly. The default state is managed via LocalStorage.
 *
 * @see {@link CustomPromptListItem} for user-created prompts
 */
export function BuiltInPromptListItem({
  prompt,
  category,
  onRecord,
  onSetAsDefault,
  onRefresh,
  currentDefaultId,
}: BuiltInPromptListItemProps) {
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

  // Build accessories array (tags displayed on the right)
  const accessories: List.Item.Accessory[] = [
    { tag: { value: category, color: Color.Blue } },
    ...(isDefault ? [{ tag: { value: "Default", color: Color.Green } }] : []),
  ];

  return (
    <List.Item
      icon={Icon.Stars}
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
        </ActionPanel>
      }
    />
  );
}
