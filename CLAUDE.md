# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Speechly is a **Raycast extension for Windows** that provides speech-to-text transcription using OpenAI's Whisper API. It features:
- **Instant auto-start recording** when the command is launched
- **Real-time waveform visualization** during recording
- **Press Enter to stop** recording as the primary mechanism
- **Optional silence detection** (disabled by default) that auto-stops after 5 seconds of silence
- **Zero external dependencies** - uses Windows PowerShell with MCI API (no SoX or other software required)
- **Flexible output modes** (clipboard, paste at cursor, or both)

## Development Commands

```bash
# Start development mode with hot reload
npm run dev

# Build the extension for production
npm run build

# Lint code
npm run lint

# Fix linting issues automatically
npm run fix-lint

# Publish to Raycast Store
npm run publish
```

## Key Architecture Patterns

### Unified Recording Interface

The extension provides a **unified interface** that combines quick recording and custom prompt recording in a single command with integrated prompt management.

**Implementation:** `src/record-speech-unified.tsx`
- Main view shows "Quick Record" option, "Add Custom Prompt" action, and all saved prompts in a List
- User can create/edit prompts directly within the same interface
- User selects either quick record or a custom prompt to start recording
- Same recording component handles both modes with different prompt configurations
- Backend automatically applies appropriate AI refinement based on selection

### Recording Modes

1. **Quick Record Mode**: Uses default AI refinement settings from preferences (if enabled)
2. **Custom Prompt Mode**: Applies user-defined prompt for specialized refinement

### Reusable Components Pattern

**PromptForm Component** (`src/components/PromptForm.tsx`):
- Standalone, reusable form for creating and editing prompts
- Handles both create and edit modes with a single implementation
- Can be embedded in any view as a sub-component
- Provides validation and error handling

**Waveform Component** (`src/components/Waveform.tsx`):
- Generates markdown-based waveform visualization
- Displays recording duration and audio levels
- Shows custom prompt name (left) and timer (right) during recording
- No prompt name displayed for quick record mode

### Auto-Start Recording Behavior

Once a mode is selected, recording **automatically starts** - no manual "Start Recording" button click required.

**Implementation:**
- Uses `useEffect` with `hasStartedRef` to ensure recording starts only once on mount
- Initial state is `RecordingStatus.RECORDING` instead of `IDLE`
- `startRecording()` is called automatically in the useEffect hook

### C#-Style Model Organization

All types and models are organized in separate files under `src/models/`:
- Each model/type has its own dedicated file
- Barrel export through `src/models/index.ts`
- Clean imports throughout the codebase
- Easy to navigate and maintain

### Stop Recording Mechanisms

**Primary:** Press Enter key stops recording (handled by Raycast ActionPanel)
**Secondary (Optional):** Silence detection auto-stops after 5 seconds of consecutive silence
**Tertiary:** Max recording duration limit (configurable, default 60s)

### Provider Pattern for Speech-to-Text Services

The codebase uses the **Strategy pattern** to support multiple speech-to-text providers. While currently only OpenAI Whisper is implemented, the architecture is designed for easy extensibility.

**Key files:**
- `src/services/speech-providers/base-provider.ts` - Abstract base class defining the provider interface
- `src/services/speech-providers/whisper-provider.ts` - OpenAI Whisper implementation
- `src/services/speech-providers/index.ts` - Factory function for provider creation

**To add a new provider:**
1. Create a new class extending `BaseSpeechProvider`
2. Implement `transcribe()`, `validateConfig()`, and set `name` property
3. Update the factory function in `index.ts` to return the new provider based on preferences
4. Add necessary preferences to `package.json`

### Component Responsibilities

**Main UI Component** (`src/record-speech-unified.tsx`):
- **Unified interface** showing Quick Record, Add Custom Prompt, and saved prompts
- User can create/edit prompts inline using PromptForm component
- User selects recording mode before starting
- **Auto-starts recording on mount** after mode selection - no user interaction required
- Manages recording state machine (INITIALIZING → RECORDING → PROCESSING → COMPLETED/ERROR)
- Coordinates between AudioRecorder, SpeechProvider, and OutputHandler
- Handles UI rendering with waveform visualization
- Displays custom prompt name on left, timer on right during recording
- Uses React hooks for state management and cleanup
- Supports both default AI refinement and custom prompts seamlessly
- Implements view state management (list, recording, addPrompt, editPrompt)

**AudioRecorder** (`src/services/audio-recorder.ts`):
- Uses **Windows PowerShell** with **MCI (Media Control Interface)** API
- **No external dependencies** - uses built-in Windows APIs (no SoX, no native addons)
- **Works within Raycast's constraints** - no native Node.js addons (.node files)
- Creates temporary WAV files (16-bit PCM, 16kHz, mono)
- Generates simulated audio levels for waveform visualization
- Keeps last 50 audio level samples for smooth waveform rendering
- **Implements optional silence detection:**
  - Configurable via `enableSilenceDetection` option (default: false)
  - Uses timer-based approach (simulated sound detection)
  - Silence threshold: 0.01 amplitude (configurable)
  - Calls `onSilenceDetected` callback when silence duration exceeded
- Uses `spawn()` to run PowerShell process in background
- Handles cleanup of temporary audio files and PowerShell processes

**OutputHandler** (`src/services/output-handler.ts`):
- Platform-specific: Uses PowerShell SendKeys for "paste at cursor" functionality
- Supports three output modes: clipboard, cursor, both
- Includes VBScript fallback method (currently unused but available)

**Waveform Component** (`src/components/Waveform.tsx`):
- Generates markdown-based waveform visualization using Unicode blocks
- Displays recording duration and visual feedback

## Windows-Specific Considerations

This extension is built specifically for **Raycast on Windows**:

1. **Audio Recording**: Uses PowerShell with Windows MCI API - **NO SoX or external software required**
2. **Paste Functionality**: Uses PowerShell `SendKeys` to simulate Ctrl+V for pasting at cursor
3. **Error Handling**: Provides Windows-specific error messages and installation guidance

## Data Flow

1. User launches command → Auto-start recording via `useEffect` → `AudioRecorder.startRecording()`
2. PowerShell process spawned with MCI commands → Audio captured via Windows MCI API
3. Simulated waveform levels generated via `setInterval` → waveform updates via callback
4. Silence detection (if enabled) → timer-based simulation → triggers callback after 5s silence
5. User presses Enter (or silence detected) → `AudioRecorder.stopRecording()` executes MCI stop/save commands
6. WAV file sent to `SpeechProvider.transcribe()`
7. Transcribed text sent to `OutputHandler.handleOutput()` based on preferences
8. Temporary audio file cleaned up via `AudioRecorder.cleanup()`

## Type Safety

All shared types are centralized in `src/types/index.ts`:
- `Preferences` - Extension configuration from Raycast (includes `enableSilenceDetection`)
- `OutputMode`, `RecordingStatus` - Enums for states
- `SpeechToTextProvider` - Interface for provider pattern
- `TranscriptionResult`, `TranscriptionOptions` - API contracts
- `AudioRecorderOptions` - Options for audio recorder (includes silence detection config)

## Silence Detection Implementation

Silence detection is **optional and disabled by default**. When enabled in preferences:

1. User enables "Enable Silence Detection" checkbox in preferences
2. `AudioRecorder` is initialized with `enableSilenceDetection: true`
3. During recording, `checkSilence()` monitors RMS levels every frame
4. If RMS stays below threshold (500) for 5 consecutive seconds, triggers `onSilenceDetected` callback
5. Main component receives callback and calls `stopRecording()`
6. Toast notification shows "Silence detected" message

**Configuration:**
- `silenceThreshold`: 0.01 amplitude (lower values = more sensitive)
- `silenceDuration`: 5000ms (5 seconds)
- Preference default: `false` (disabled)
- **Note:** Silence detection uses a timer-based simulation approach due to limitations in accessing real-time audio levels from MCI

## Error Handling

Custom error classes in `src/utils/errors.ts` provide specific error types:
- `MicrophoneAccessError` - Microphone permission issues
- `RecordingError` - Audio recording failures
- `WhisperAPIError` - OpenAI API errors
- `OutputError` - Output handling failures

Error messages are formatted with `formatErrorMessage()` to provide user-friendly guidance.

## Testing & Development Notes

- The extension uses Raycast's development mode (`ray develop`) which provides hot reload
- Audio files are stored in system temp directory with timestamp-based unique names
- Recording duration is limited by `maxRecordingDuration` preference (default 60s)
- Audio levels are simulated (10-60 range) for visualization since MCI doesn't provide real-time levels
- OpenAI API uses `verbose_json` response format to capture language detection and duration
- PowerShell process runs MCI commands to record audio in the background

## Audio Recording Implementation History

**First approach (removed):**
- Used `node-record-lpcm16` which required SoX installation
- SoX had to be installed separately and added to PATH
- Caused deployment issues and user friction

**Second approach (attempted, failed):**
- Tried `@picovoice/pvrecorder-node` (PvRecorder)
- Native Node.js addon that bundles PortAudio
- **Failed:** Raycast extensions don't support native addons (.node files) due to esbuild limitations
- GitHub Issue #135 on raycast/extensions documents this limitation

**Current approach (working):**
- Uses **Windows PowerShell** with **MCI (Media Control Interface) API**
- Executes PowerShell scripts that call Windows winmm.dll (mciSendString)
- **Zero external dependencies** - uses built-in Windows APIs
- **Works within Raycast constraints** - no native addons required
- Spawns PowerShell process in background for recording
- Simulates audio levels for waveform visualization
- Successfully creates WAV files compatible with OpenAI Whisper API

## Future Extensibility

The codebase is explicitly designed to support:
- Additional speech-to-text providers (Google Cloud, Azure, AWS, local models)
- Alternative audio recording backends
- Additional output modes or platforms
- Configurable silence detection thresholds
- Voice activity detection (VAD) integration

When adding features, maintain the separation of concerns between recording, transcription, and output handling.

## Key User Experience Requirements

1. **Instant recording** - No clicking "Start Recording" button
2. **Clear stop mechanism** - "Press Enter" is prominently displayed
3. **Optional silence detection** - Must be disabled by default, user must opt-in
4. **Visual feedback** - Waveform shows recording is active
5. **No external software** - Works out of the box, no SoX or other tools needed
