# Speechly - Speech-to-Text for Raycast Windows

A powerful Raycast extension for Windows that enables speech-to-text transcription using OpenAI's Whisper API. Record your voice and convert it to text with real-time waveform visualization.

## Features

- 🎤 **Instant Recording** - Automatically starts recording when you launch the command
- 📊 **Real-time Waveform** - Visual feedback showing your voice input as you speak
- 🤖 **OpenAI Whisper** - High-quality transcription using state-of-the-art AI
- 📋 **Flexible Output** - Copy to clipboard, paste at cursor, or both
- 🌍 **Multi-language Support** - Supports multiple languages with auto-detection
- 🔇 **Optional Silence Detection** - Automatically stops recording after 5 seconds of silence (configurable)
- ⚡ **Zero External Dependencies** - No need to install SoX or any other external software
- 🔌 **Extensible Architecture** - Designed for future speech-to-text provider integrations

## Prerequisites

### Required

1. **OpenAI API Key**
   - Get your API key from: [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
   - You'll need an active OpenAI account with Whisper API access

### No External Software Required

This extension uses **Windows PowerShell** with the Windows MCI (Media Control Interface) API for audio recording. It works directly with Windows built-in audio APIs without requiring any external software installation!

## Installation

1. Install the extension in Raycast for Windows
2. Open the extension preferences and configure:
   - **OpenAI API Key** (required)
   - **Output Mode** (clipboard/cursor/both)
   - **Language** (optional, for better accuracy)
   - **Max Recording Duration** (default: 60 seconds)
   - **Enable Silence Detection** (optional, disabled by default)

## Usage

Speechly provides **three main commands** for different workflows:

### 1. Quick Record ⚡ (Recommended for Frequent Use)

**Zero-click recording** - perfect for rapid transcriptions!

1. Launch: **Quick Record**
2. Recording starts **instantly** with your default prompt
3. Speak clearly into your microphone
4. **Press Enter** to stop recording
5. Text is automatically transcribed and refined
6. Output according to your preferences

**Pro Tip**: Set a global hotkey in Raycast preferences for even faster access!

### 2. Record with Prompt 📋 (Choose Specific Formatting)

**Select a prompt before recording** - perfect for specific use cases!

1. Launch: **Record with Prompt**
2. Browse **7 built-in prompts** organized by category:
   - **General**: Default (basic cleanup)
   - **Communication**: Professional Email, Social Media Post
   - **Development**: Code Documentation, Technical Documentation
   - **Productivity**: Meeting Notes, Task List
3. Or select from your **custom prompts**
4. Recording starts with your chosen prompt
5. Get perfectly formatted output

**Built-in Prompts** (marked with blue tag):
- Cannot be edited or deleted
- Professional, tested templates
- Cover common use cases
- Perfect starting point

**Custom Prompts** (marked with purple tag):
- Create your own prompts with **"Add Custom Prompt"**
- Organize by category (Work, Personal, Writing, etc.)
- Edit anytime with `Cmd+E`
- Delete unused prompts

### 3. Transcription History 📚

1. Launch: **Transcription History**
2. View all past transcriptions (last 100)
3. See which prompt was used
4. Copy text to clipboard
5. Delete entries or clear all history

## Setting Your Default Prompt

Your **default prompt** is used by Quick Record for instant recording.

**How to set**:
1. Open **Record with Prompt**
2. Find your preferred prompt (built-in or custom)
3. Press `Cmd+D` or select "Set as Default Prompt"
4. Now Quick Record will use this prompt automatically!

**Default Indicator**: Look for the green "Default" tag

**Examples**:
- Business users → Set "Professional Email" as default
- Developers → Set "Code Documentation" as default
- General users → Keep "Default" for basic cleanup

## Creating Custom Prompts

Custom prompts let you create specialized formatting for any workflow:

**Example Prompts**:
- **Meeting Minutes**: "Convert into structured meeting notes with action items, decisions, and next steps"
- **Blog Post**: "Transform into engaging blog post with title, introduction, body paragraphs, and conclusion"
- **Customer Support**: "Format as empathetic customer support response with solution steps"
- **Code Review**: "Write as constructive code review comment with examples"

**To Create**:
1. Open **Record with Prompt**
2. Select **"Add Custom Prompt"**
3. Enter:
   - **Name**: e.g., "Blog Post Draft"
   - **Category**: e.g., "Writing" (optional, for organization)
   - **Prompt**: Detailed instructions for the AI
4. Save and start using!

**Categories** help organize large prompt libraries:
- Work, Personal, Communication, Development, Writing, etc.
- Prompts are grouped by category for easy discovery

## Configuration

### Output Modes

- **Copy to Clipboard** - Transcribed text is copied to clipboard only
- **Paste at Cursor** - Text is automatically pasted at the current cursor position
- **Both** - Text is copied AND pasted simultaneously

### Language Settings

Specify the language code for better transcription accuracy:
- `en` - English
- `es` - Spanish
- `fr` - French
- `de` - German
- `ja` - Japanese
- `zh` - Chinese
- Leave empty for automatic language detection

### Advanced Settings

- **Whisper Model** - Currently supports `whisper-1` (recommended)
- **Max Recording Duration** - Safety limit (1-300 seconds)
- **Enable Silence Detection** - When enabled, automatically stops recording after 5 consecutive seconds of silence (disabled by default)

## Troubleshooting

### "Microphone access denied"
- Check Windows privacy settings
- Allow microphone access for Raycast
- Ensure your microphone is connected and working

### "Invalid OpenAI API key"
- Verify your API key is correct
- Check your OpenAI account has Whisper API access
- Update the key in extension preferences

### "Paste at cursor not working"
- Ensure PowerShell execution is enabled
- Try using "Copy to Clipboard" mode instead
- Check Windows permissions for automation

## Architecture

### Extensible Design

The extension is built with a modular architecture that supports future speech-to-text providers:

```
src/
├── record-speech.tsx          # Main UI component
├── types/index.ts             # TypeScript definitions
├── services/
│   ├── audio-recorder.ts      # Audio recording logic
│   ├── speech-providers/      # Speech-to-text providers
│   │   ├── base-provider.ts   # Abstract base class
│   │   ├── whisper-provider.ts # OpenAI Whisper implementation
│   │   └── index.ts           # Provider factory
│   └── output-handler.ts      # Output handling (clipboard/paste)
├── components/
│   └── Waveform.tsx          # Waveform visualization
└── utils/
    ├── preferences.ts         # Preferences helpers
    └── errors.ts             # Error handling
```

### Future Provider Support

The architecture is designed to easily add new providers:
- Google Cloud Speech-to-Text
- Microsoft Azure Speech Services
- AWS Transcribe
- Custom on-device models

Simply implement the `BaseSpeechProvider` interface and add to the factory function.

## Technical Details

### Audio Recording
- **Format:** WAV (16-bit PCM)
- **Sample Rate:** 16 kHz
- **Channels:** Mono
- **Technology:** Windows PowerShell + MCI (Media Control Interface) API
- **Dependencies:** None - uses built-in Windows APIs

### API Integration
- **Provider:** OpenAI Whisper API
- **Model:** whisper-1
- **Response Format:** Verbose JSON (includes language detection)

### Output Methods
- **Clipboard:** Raycast Clipboard API
- **Paste:** Windows PowerShell SendKeys automation

## Privacy & Security

- Your OpenAI API key is stored securely in Raycast preferences
- Audio recordings are temporary and deleted after transcription
- No audio data is stored permanently
- All processing happens via OpenAI's API

## License

MIT License - See LICENSE file for details

## Credits

- Built for Raycast Windows
- Uses OpenAI Whisper API for transcription
- Audio recording via Windows PowerShell and MCI API

## Support

For issues, feature requests, or contributions, please visit the GitHub repository.

---

**Author:** poziel
**Version:** 1.0.0
**Platform:** Windows
