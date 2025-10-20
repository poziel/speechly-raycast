# Keyboard Shortcuts Reference

This document outlines all keyboard shortcuts used in the Speechly extension. Shortcuts are designed to be intuitive and follow platform conventions.

## Global Shortcuts

These shortcuts work across all Raycast extensions and are managed by Raycast itself:

- **Open Raycast**: User-configured in Raycast preferences
- **Search commands**: Start typing in Raycast to search for "Record Speech to Text"

## Record Speech to Text - Main Interface

### Quick Actions

| Action | Shortcut | Platform | Description |
|--------|----------|----------|-------------|
| Start Quick Record | `Enter` | All | Start recording with default settings |
| Add Custom Prompt | N/A | All | Select "Add Custom Prompt" and press Enter |
| Open Preferences | `Cmd+,` | macOS | Open extension preferences |
| Open Preferences | `Ctrl+,` | Windows | Open extension preferences |

### Custom Prompt Actions

| Action | Shortcut | Platform | Description |
|--------|----------|----------|-------------|
| Record with Prompt | `Enter` | All | Start recording with selected prompt |
| Edit Prompt | `Cmd+E` | macOS | Edit the selected custom prompt |
| Edit Prompt | `Ctrl+E` | Windows | Edit the selected custom prompt |
| Delete Prompt | `Cmd+Delete` | macOS | Delete the selected custom prompt |
| Delete Prompt | `Ctrl+Delete` | Windows | Delete the selected custom prompt |

## Recording View

### During Recording

| Action | Shortcut | Platform | Description |
|--------|----------|----------|-------------|
| Stop Recording | `Enter` | All | Stop recording and process transcription |
| Open Preferences | `Cmd+,` | macOS | Open extension preferences |
| Open Preferences | `Ctrl+,` | Windows | Open extension preferences |

### After Transcription Complete

| Action | Shortcut | Platform | Description |
|--------|----------|----------|-------------|
| Record Again | N/A | All | Select and press Enter |
| Copy Transcription | N/A | All | Select and press Enter |
| Back to Menu | N/A | All | Select and press Enter |

## Prompt Form (Add/Edit)

### Form Actions

| Action | Shortcut | Platform | Description |
|--------|----------|----------|-------------|
| Submit Form | `Cmd+Enter` | macOS | Save the prompt |
| Submit Form | `Ctrl+Enter` | Windows | Save the prompt |
| Cancel | `Cmd+Esc` | All | Cancel and return to main view |

## Transcription History

### History Navigation

| Action | Shortcut | Platform | Description |
|--------|----------|----------|-------------|
| Copy Text | `Cmd+C` | macOS | Copy selected transcription |
| Copy Text | `Ctrl+C` | Windows | Copy selected transcription |
| Delete Entry | `Cmd+Delete` | macOS | Delete history entry |
| Delete Entry | `Ctrl+Delete` | Windows | Delete history entry |

## Design Principles

### Platform-Specific Considerations

1. **macOS**:
   - Uses `Cmd` (⌘) as the primary modifier
   - `Delete` key for destructive actions
   - Follows macOS Human Interface Guidelines

2. **Windows**:
   - Uses `Ctrl` as the primary modifier
   - `Delete` key for destructive actions
   - Follows Windows keyboard conventions

### Consistency

- **Enter**: Primary action (submit, start, open)
- **Escape**: Cancel or go back
- **Cmd/Ctrl + E**: Edit actions
- **Cmd/Ctrl + Delete**: Delete actions
- **Cmd/Ctrl + ,**: Open preferences (platform standard)

## Customization

Raycast allows users to customize keyboard shortcuts for commands through:

1. Open Raycast Preferences
2. Go to Extensions → Speechly
3. Click on a command
4. Configure custom hotkey

## Notes

- All shortcuts are case-insensitive
- Shortcuts only work when the extension is active
- System-wide shortcuts may override extension shortcuts
- Some shortcuts may conflict with other Raycast extensions
