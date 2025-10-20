import {
  List,
  ActionPanel,
  Action,
  showToast,
  Toast,
  Icon,
  confirmAlert,
  Alert,
  Clipboard,
  Color,
  Detail,
} from "@raycast/api";
import { useState, useEffect } from "react";
import {
  getAllTranscriptionHistory,
  deleteTranscriptionHistoryEntry,
  clearAllTranscriptionHistory,
} from "./utils/storage";
import { TranscriptionHistoryEntry } from "./models";

type ViewMode = "list" | "details" | "property";
type PropertyType = "refinedText" | "originalText" | "prompt";

export default function TranscriptionHistory() {
  const [history, setHistory] = useState<TranscriptionHistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedEntry, setSelectedEntry] = useState<TranscriptionHistoryEntry | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<PropertyType | null>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    try {
      const allHistory = await getAllTranscriptionHistory();
      setHistory(allHistory);
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Failed to load history",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDeleteEntry(entry: TranscriptionHistoryEntry) {
    const confirmed = await confirmAlert({
      title: "Delete Entry",
      message: "Are you sure you want to delete this transcription?",
      primaryAction: {
        title: "Delete",
        style: Alert.ActionStyle.Destructive,
      },
    });

    if (confirmed) {
      try {
        await deleteTranscriptionHistoryEntry(entry.id);
        await showToast({
          style: Toast.Style.Success,
          title: "Entry deleted",
        });
        await loadHistory();
        setViewMode("list");
        setSelectedEntry(null);
        setSelectedProperty(null);
      } catch (error) {
        await showToast({
          style: Toast.Style.Failure,
          title: "Failed to delete entry",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  }

  async function handleClearAllHistory() {
    const confirmed = await confirmAlert({
      title: "Clear All History",
      message: "Are you sure you want to delete all transcription history? This action cannot be undone.",
      primaryAction: {
        title: "Clear All",
        style: Alert.ActionStyle.Destructive,
      },
    });

    if (confirmed) {
      try {
        await clearAllTranscriptionHistory();
        await showToast({
          style: Toast.Style.Success,
          title: "History cleared",
        });
        await loadHistory();
        setViewMode("list");
        setSelectedEntry(null);
        setSelectedProperty(null);
      } catch (error) {
        await showToast({
          style: Toast.Style.Failure,
          title: "Failed to clear history",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  }

  async function handleCopyText(text: string, label: string) {
    await Clipboard.copy(text);
    await showToast({
      style: Toast.Style.Success,
      title: `${label} copied to clipboard`,
    });
  }

  function formatDuration(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  }

  function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString();
  }

  function getPreview(text: string, maxLength: number = 100): string {
    if (!text) return "";
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  }

  function handleBack() {
    if (viewMode === "property") {
      setViewMode("details");
      setSelectedProperty(null);
    } else if (viewMode === "details") {
      setViewMode("list");
      setSelectedEntry(null);
    }
  }

  function handleEntrySelect(entry: TranscriptionHistoryEntry) {
    setSelectedEntry(entry);
    setViewMode("details");
  }

  function handlePropertySelect(property: PropertyType) {
    setSelectedProperty(property);
    setViewMode("property");
  }

  // Main list view
  if (viewMode === "list") {
    if (isLoading) {
      return <List isLoading={true} />;
    }

    if (history.length === 0) {
      return (
        <List>
          <List.EmptyView
            icon={Icon.Clock}
            title="No Transcription History"
            description="Your transcription history will appear here after you record and transcribe speech"
          />
        </List>
      );
    }

    return (
      <List searchBarPlaceholder="Search transcriptions...">
        {history.map((entry) => {
          const accessories: List.Item.Accessory[] = [];

          if (entry.promptName) {
            accessories.push({
              tag: { value: entry.promptName, color: Color.Blue },
            });
          }

          return (
            <List.Item
              key={entry.id}
              title={getPreview(entry.refinedText || entry.originalText, 80)}
              accessories={accessories}
              actions={
                <ActionPanel>
                  <Action title="View Details" icon={Icon.Eye} onAction={() => handleEntrySelect(entry)} />
                  <Action
                    title="Copy Transcription"
                    icon={Icon.Clipboard}
                    onAction={() => handleCopyText(entry.refinedText || entry.originalText, "Transcription")}
                    shortcut={{
                      windows: { modifiers: ["ctrl"], key: "c" },
                      macOS: { modifiers: ["cmd"], key: "c" },
                    }}
                  />
                  {entry.originalText && entry.refinedText && entry.originalText !== entry.refinedText && (
                    <Action
                      title="Copy Original Text"
                      icon={Icon.Clipboard}
                      onAction={() => handleCopyText(entry.originalText, "Original text")}
                      shortcut={{
                        windows: { modifiers: ["ctrl", "shift"], key: "c" },
                        macOS: { modifiers: ["cmd", "shift"], key: "c" },
                      }}
                    />
                  )}
                  <Action
                    title="Delete Entry"
                    icon={Icon.Trash}
                    style={Action.Style.Destructive}
                    onAction={() => handleDeleteEntry(entry)}
                    shortcut={{
                      windows: { modifiers: ["ctrl"], key: "deleteForward" },
                      macOS: { modifiers: ["cmd"], key: "deleteForward" },
                    }}
                  />
                  <Action
                    title="Clear All History"
                    icon={Icon.Trash}
                    style={Action.Style.Destructive}
                    onAction={handleClearAllHistory}
                    shortcut={{
                      windows: { modifiers: ["ctrl", "shift"], key: "deleteForward" },
                      macOS: { modifiers: ["cmd", "shift"], key: "deleteForward" },
                    }}
                  />
                </ActionPanel>
              }
            />
          );
        })}
      </List>
    );
  }

  // Details view (properties list)
  if (viewMode === "details" && selectedEntry) {
    return (
      <DetailsView
        entry={selectedEntry}
        onBack={handleBack}
        onPropertySelect={handlePropertySelect}
        onDelete={handleDeleteEntry}
        onCopy={handleCopyText}
      />
    );
  }

  // Property view (full text display)
  if (viewMode === "property" && selectedEntry && selectedProperty) {
    return (
      <PropertyView entry={selectedEntry} property={selectedProperty} onBack={handleBack} onCopy={handleCopyText} />
    );
  }

  return <List isLoading={true} />;
}

interface DetailsViewProps {
  entry: TranscriptionHistoryEntry;
  onBack: () => void;
  onPropertySelect: (property: PropertyType) => void;
  onDelete: (entry: TranscriptionHistoryEntry) => void;
  onCopy: (text: string, label: string) => Promise<void>;
}

function DetailsView({ entry, onBack, onPropertySelect, onDelete, onCopy }: DetailsViewProps) {
  const hasRefinement = entry.refinedText && entry.refinedText !== entry.originalText;

  function formatDuration(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  }

  function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString();
  }

  function getPreview(text: string, maxLength: number = 60): string {
    if (!text) return "";
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  }

  return (
    <List searchBarPlaceholder="View transcription properties...">
      {/* Date */}
      <List.Item
        icon={Icon.Calendar}
        title="Date"
        accessories={[{ text: formatDate(entry.createdAt) }]}
        actions={
          <ActionPanel>
            <Action title="Back to List" icon={Icon.ArrowLeft} onAction={onBack} />
          </ActionPanel>
        }
      />

      {/* Duration */}
      <List.Item
        icon={Icon.Clock}
        title="Duration"
        accessories={[{ text: formatDuration(entry.duration) }]}
        actions={
          <ActionPanel>
            <Action title="Back to List" icon={Icon.ArrowLeft} onAction={onBack} />
          </ActionPanel>
        }
      />

      {/* Language */}
      {entry.language && (
        <List.Item
          icon={Icon.Globe}
          title="Language"
          accessories={[{ text: entry.language }]}
          actions={
            <ActionPanel>
              <Action title="Back to List" icon={Icon.ArrowLeft} onAction={onBack} />
            </ActionPanel>
          }
        />
      )}

      {/* Refined Text */}
      {hasRefinement && (
        <List.Item
          icon={Icon.Stars}
          title="Refined Text"
          subtitle={getPreview(entry.refinedText || "")}
          accessories={[{ icon: Icon.ChevronRight }]}
          actions={
            <ActionPanel>
              <Action title="Show Full Text" icon={Icon.Eye} onAction={() => onPropertySelect("refinedText")} />
              <Action
                title="Copy Text"
                icon={Icon.Clipboard}
                onAction={() => onCopy(entry.refinedText || "", "Refined text")}
                shortcut={{ modifiers: ["cmd"], key: "c" }}
              />
              <Action title="Back to List" icon={Icon.ArrowLeft} onAction={onBack} />
            </ActionPanel>
          }
        />
      )}

      {/* Original Text */}
      <List.Item
        icon={Icon.Document}
        title={hasRefinement ? "Original Text" : "Text"}
        subtitle={getPreview(entry.originalText)}
        accessories={[{ icon: Icon.ChevronRight }]}
        actions={
          <ActionPanel>
            <Action title="Show Full Text" icon={Icon.Eye} onAction={() => onPropertySelect("originalText")} />
            <Action
              title="Copy Text"
              icon={Icon.Clipboard}
              onAction={() => onCopy(entry.originalText, "Original text")}
              shortcut={{ modifiers: ["cmd"], key: "c" }}
            />
            <Action title="Back to List" icon={Icon.ArrowLeft} onAction={onBack} />
          </ActionPanel>
        }
      />

      {/* Prompt Used */}
      {entry.promptUsed && (
        <List.Item
          icon={Icon.Message}
          title="Prompt Used"
          subtitle={entry.promptName || "Unknown"}
          accessories={[{ icon: Icon.ChevronRight }]}
          actions={
            <ActionPanel>
              <Action title="Show Full Prompt" icon={Icon.Eye} onAction={() => onPropertySelect("prompt")} />
              <Action
                title="Copy Prompt"
                icon={Icon.Clipboard}
                onAction={() => onCopy(entry.promptUsed || "", "Prompt")}
                shortcut={{ modifiers: ["cmd"], key: "c" }}
              />
              <Action title="Back to List" icon={Icon.ArrowLeft} onAction={onBack} />
            </ActionPanel>
          }
        />
      )}

      {/* Delete Entry */}
      <List.Item
        icon={{ source: Icon.Trash, tintColor: Color.Red }}
        title="Delete Entry"
        accessories={[{ icon: Icon.ChevronRight }]}
        actions={
          <ActionPanel>
            <Action
              title="Delete Entry"
              icon={Icon.Trash}
              style={Action.Style.Destructive}
              onAction={() => onDelete(entry)}
              shortcut={{ modifiers: ["cmd"], key: "delete" }}
            />
            <Action title="Back to List" icon={Icon.ArrowLeft} onAction={onBack} />
          </ActionPanel>
        }
      />
    </List>
  );
}

interface PropertyViewProps {
  entry: TranscriptionHistoryEntry;
  property: PropertyType;
  onBack: () => void;
  onCopy: (text: string, label: string) => Promise<void>;
}

function PropertyView({ entry, property, onBack, onCopy }: PropertyViewProps) {
  let title = "";
  let text = "";
  let copyLabel = "";

  switch (property) {
    case "refinedText":
      title = "Refined Text";
      text = entry.refinedText || "";
      copyLabel = "Refined text";
      break;
    case "originalText":
      title = "Original Text";
      text = entry.originalText;
      copyLabel = "Original text";
      break;
    case "prompt":
      title = "Prompt Used";
      text = entry.promptUsed || "";
      copyLabel = "Prompt";
      break;
  }

  const markdown = `# ${title}\n\n${text}`;

  return (
    <Detail
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action title="Back to Details" icon={Icon.ArrowLeft} onAction={onBack} />
          <Action
            title="Copy Text"
            icon={Icon.Clipboard}
            onAction={() => onCopy(text, copyLabel)}
            shortcut={{ modifiers: ["cmd"], key: "c" }}
          />
        </ActionPanel>
      }
    />
  );
}
