# Pause/Resume Recording Feature - Implementation Plan

## Overview

This document outlines a comprehensive plan to implement pause/resume functionality for audio recording in the Speechly extension. The approach uses a "stop-start-merge" strategy where pausing stops the current recording, resuming starts a new recording, and the audio files are merged before transcription.

---

## Architecture Approach: Multiple Recordings + Audio Merging

### Strategy

Instead of trying to pause/resume a single audio stream (complex and error-prone), we'll:

1. **Pause Action**: Stop the current recording and save to a temporary file
2. **Resume Action**: Start a new recording to a new temporary file
3. **Final Stop**: Merge all audio segments into a single file before transcription

### Benefits

- ✅ Simpler implementation - no stream state management
- ✅ Uses existing `startRecording()` and `stopRecording()` methods
- ✅ Avoids audio stream corruption issues
- ✅ Works reliably with the `mic` package
- ✅ Clean audio segments without buffer management complexity

### Trade-offs

- Small gap (< 100ms) between segments during pause/resume transitions
- Requires audio file merging functionality
- Slightly more disk I/O (multiple temp files)

---

## Technical Components

### 1. Audio File Merging

**Technology Choice: `fluent-ffmpeg`**
- Industry-standard audio processing library
- Node.js wrapper for FFmpeg
- Supports WAV concatenation without re-encoding
- Cross-platform (Windows, macOS, Linux)

**Installation:**
```bash
npm install fluent-ffmpeg @types/fluent-ffmpeg
```

**FFmpeg Requirement:**
- FFmpeg must be installed on the system
- Windows: Can be bundled or require user installation
- Detection: Check if FFmpeg is available in PATH

**Merge Implementation:**
```typescript
import ffmpeg from 'fluent-ffmpeg';

async function mergeAudioFiles(files: string[], outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const command = ffmpeg();

    // Add all input files
    files.forEach(file => command.input(file));

    // Merge with concat filter (no re-encoding, preserves quality)
    command
      .on('end', () => resolve())
      .on('error', (err) => reject(err))
      .mergeToFile(outputPath, tmpdir());
  });
}
```

### 2. Enhanced AudioRecorder Class

**New State Management:**
```typescript
export class AudioRecorder {
  private isPaused: boolean = false;
  private audioSegments: string[] = []; // Paths to segment files
  private currentSegmentIndex: number = 0;

  // ... existing properties
}
```

**New Methods:**

```typescript
/**
 * Pause the current recording
 * Stops the mic, saves current segment, prepares for resume
 */
async pauseRecording(): Promise<void> {
  if (!this.isRecordingActive || this.isPaused) {
    throw new RecordingError("Cannot pause - not recording or already paused");
  }

  // Stop current mic instance
  this.micInstance.stop();

  // Save current segment
  await this.finalizeCurrentSegment();

  // Update state
  this.isPaused = true;
  this.isRecordingActive = false;

  console.log(`[AudioRecorder] Paused - saved segment ${this.currentSegmentIndex}`);
}

/**
 * Resume recording
 * Starts a new recording segment
 */
async resumeRecording(): Promise<void> {
  if (!this.isPaused) {
    throw new RecordingError("Cannot resume - not paused");
  }

  // Increment segment index
  this.currentSegmentIndex++;

  // Create new segment file path
  const segmentPath = join(tmpdir(), `speechly-segment-${Date.now()}-${this.currentSegmentIndex}.wav`);
  this.audioSegments.push(segmentPath);

  // Start new recording to new segment
  await this.startNewSegment(segmentPath);

  // Update state
  this.isPaused = false;
  this.isRecordingActive = true;

  console.log(`[AudioRecorder] Resumed - recording segment ${this.currentSegmentIndex}`);
}

/**
 * Stop recording and merge all segments
 */
async stopRecording(): Promise<string> {
  // Stop current segment
  if (this.isRecordingActive) {
    this.micInstance.stop();
    await this.finalizeCurrentSegment();
  }

  // If only one segment, return it directly
  if (this.audioSegments.length === 1) {
    return this.audioSegments[0];
  }

  // Merge multiple segments
  const mergedPath = join(tmpdir(), `speechly-merged-${Date.now()}.wav`);
  await mergeAudioFiles(this.audioSegments, mergedPath);

  // Cleanup segment files
  this.audioSegments.forEach(file => {
    try {
      unlinkSync(file);
    } catch (e) {
      console.error(`Failed to delete segment: ${file}`, e);
    }
  });

  return mergedPath;
}

/**
 * Helper: Finalize current segment
 */
private async finalizeCurrentSegment(): Promise<void> {
  if (this.fileWriteStream) {
    await new Promise<void>((resolve) => {
      this.fileWriteStream.end(() => resolve());
    });
  }

  // Wait for file system sync
  await new Promise((resolve) => setTimeout(resolve, 500));
}

/**
 * Helper: Start new segment recording
 */
private async startNewSegment(segmentPath: string): Promise<void> {
  // Create new mic instance
  this.micInstance = mic({
    rate: "16000",
    channels: "1",
    debug: true,
    fileType: "wav",
    encoding: "signed-integer",
    bitwidth: "16",
  });

  // Get new stream
  this.micInputStream = this.micInstance.getAudioStream();

  // Create new file write stream
  this.fileWriteStream = createWriteStream(segmentPath);
  this.micInputStream.pipe(this.fileWriteStream);

  // Re-attach data listeners
  this.micInputStream.on("data", (chunk: Buffer) => {
    if (!this.isRecordingActive) return;

    const level = this.calculateAudioLevel(chunk);
    this.audioLevels.push(level);

    if (this.audioLevels.length > 100) {
      this.audioLevels.shift();
    }

    if (this.audioLevelCallback) {
      this.audioLevelCallback([...this.audioLevels]);
    }
  });

  // Start recording
  this.micInstance.start();
}
```

### 3. RecordingView Component Updates

**New State:**
```typescript
const [isPaused, setIsPaused] = useState(false);
const pausedDurationRef = useRef(0); // Track total paused time
const pauseStartTimeRef = useRef<number | null>(null);
```

**Pause Handler:**
```typescript
const handlePause = useCallback(async () => {
  if (!recorderRef.current || isPaused) return;

  try {
    // Pause the interval
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }

    // Record pause start time
    pauseStartTimeRef.current = Date.now();

    // Pause recording
    await recorderRef.current.pauseRecording();

    setIsPaused(true);
    setStatus(RecordingStatus.PAUSED); // New status enum value

    await showToast({
      style: Toast.Style.Success,
      title: "Recording paused",
      message: "Press Ctrl+Enter to resume",
    });
  } catch (error) {
    const errorMessage = formatErrorMessage(error);
    await showToast({
      style: Toast.Style.Failure,
      title: "Failed to pause",
      message: errorMessage,
    });
  }
}, [isPaused]);

const handleResume = useCallback(async () => {
  if (!recorderRef.current || !isPaused) return;

  try {
    // Calculate paused duration
    if (pauseStartTimeRef.current) {
      pausedDurationRef.current += Date.now() - pauseStartTimeRef.current;
      pauseStartTimeRef.current = null;
    }

    // Resume recording
    await recorderRef.current.resumeRecording();

    setIsPaused(false);
    setStatus(RecordingStatus.RECORDING);

    // Restart interval
    durationIntervalRef.current = setInterval(() => {
      const currentDuration = recorderRef.current.getDuration();
      setDuration(currentDuration);

      if (currentDuration >= maxDuration) {
        stopRecording();
        showToast({
          style: Toast.Style.Animated,
          title: "Max duration reached",
          message: "Processing transcription...",
        });
      }
    }, 100);

    await showToast({
      style: Toast.Style.Success,
      title: "Recording resumed",
      message: "Press Enter to stop",
    });
  } catch (error) {
    const errorMessage = formatErrorMessage(error);
    await showToast({
      style: Toast.Style.Failure,
      title: "Failed to resume",
      message: errorMessage,
    });
  }
}, [isPaused, maxDuration]);
```

**Keyboard Shortcut Handler:**
```typescript
// In the action panel for RECORDING status
<Action
  title={isPaused ? "Resume Recording (Ctrl+Enter)" : "Pause Recording (Ctrl+Enter)"}
  icon={isPaused ? Icon.Play : Icon.Pause}
  onAction={isPaused ? handleResume : handlePause}
  shortcut={{ modifiers: ["ctrl"], key: "return" }}
/>
```

**Visual Indicators:**
```typescript
// In markdown generation
case RecordingStatus.PAUSED:
  return `${getWaveformMarkdown(audioLevels, false, duration, promptName)}

**⏸️ RECORDING PAUSED**

Press **Ctrl+Enter** to resume
Press **Enter** to finish and process`;
```

### 4. New Recording Status

**Update RecordingStatus Enum:**
```typescript
// src/models/RecordingStatus.ts
export enum RecordingStatus {
  IDLE = "idle",
  INITIALIZING = "initializing",
  RECORDING = "recording",
  PAUSED = "paused",        // NEW
  PROCESSING = "processing",
  COMPLETED = "completed",
  ERROR = "error",
}
```

---

## User Experience Flow

### Typical Usage

1. **Start Recording**: User triggers Quick Record or Record with Prompt
   - Recording begins automatically
   - Waveform shows live audio levels
   - UI shows "Press Enter to stop"

2. **Pause (Ctrl+Enter)**:
   - Current segment stops and saves
   - Waveform freezes (shows last state)
   - Toast: "Recording paused - Press Ctrl+Enter to resume"
   - UI shows "⏸️ RECORDING PAUSED"

3. **Resume (Ctrl+Enter)**:
   - New segment starts recording
   - Waveform updates again
   - Toast: "Recording resumed"
   - UI back to normal recording state

4. **Repeat Pause/Resume**: User can pause/resume multiple times

5. **Stop (Enter)**:
   - Final segment stops
   - All segments merge into single audio file
   - Transcription proceeds normally
   - User sees merged transcription

### Error Handling

- **FFmpeg Not Found**: Show clear error message with installation instructions
- **Merge Failure**: Fall back to transcribing only the first/last segment
- **Pause During Initialization**: Prevent pause until recording status is RECORDING
- **Max Duration While Paused**: Paused time doesn't count toward max duration

---

## Implementation Phases

### Phase 1: Audio Merging Infrastructure (2-3 hours)
- [ ] Add ffmpeg and fluent-ffmpeg dependencies
- [ ] Create `audio-merger.ts` utility with merge function
- [ ] Add FFmpeg detection and error messaging
- [ ] Write tests for audio merging

### Phase 2: AudioRecorder Updates (3-4 hours)
- [ ] Add segment tracking properties
- [ ] Implement `pauseRecording()` method
- [ ] Implement `resumeRecording()` method
- [ ] Update `stopRecording()` to handle merging
- [ ] Add segment cleanup logic
- [ ] Update duration calculation to exclude paused time

### Phase 3: UI Integration (2-3 hours)
- [ ] Add PAUSED status to RecordingStatus enum
- [ ] Add pause/resume state management to RecordingView
- [ ] Implement pause/resume handlers
- [ ] Add Ctrl+Enter keyboard shortcut
- [ ] Update waveform display for paused state
- [ ] Add visual "PAUSED" indicator

### Phase 4: Testing & Polish (2-3 hours)
- [ ] Test single pause/resume cycle
- [ ] Test multiple pause/resume cycles
- [ ] Test pause at beginning, middle, end of recording
- [ ] Test max duration behavior with pauses
- [ ] Test error scenarios (FFmpeg missing, merge failure)
- [ ] Test with different recording durations
- [ ] Verify merged audio quality

### Phase 5: Documentation (1 hour)
- [ ] Update README with pause/resume feature
- [ ] Update KEYBOARD_SHORTCUTS.md with Ctrl+Enter
- [ ] Add troubleshooting section for FFmpeg
- [ ] Update FEATURE_GUIDE.md

**Total Estimated Time: 10-14 hours**

---

## Technical Considerations

### FFmpeg Dependency

**Windows Installation:**
```bash
# Option 1: Chocolatey
choco install ffmpeg

# Option 2: Scoop
scoop install ffmpeg

# Option 3: Manual
# Download from https://ffmpeg.org/download.html
# Add to PATH
```

**Detection in Code:**
```typescript
import { exec } from "child_process";

async function checkFFmpegAvailable(): Promise<boolean> {
  return new Promise((resolve) => {
    exec("ffmpeg -version", (error) => {
      resolve(!error);
    });
  });
}
```

**Error Message:**
```
FFmpeg Required

The pause/resume feature requires FFmpeg to merge audio segments.

Windows Installation:
1. Install via Chocolatey: choco install ffmpeg
2. Or download from https://ffmpeg.org/download.html
3. Add FFmpeg to your system PATH

After installation, restart Raycast and try again.
```

### Audio Quality Considerations

- **No Quality Loss**: Concatenating WAV files doesn't re-encode
- **Same Format**: All segments use identical format (16kHz, mono, 16-bit)
- **Seamless Merging**: FFmpeg's concat demuxer preserves exact audio
- **Gap Between Segments**: < 100ms gap during pause/resume (acceptable)

### Performance Considerations

- **Segment File Size**: ~960 KB per minute of recording (16kHz mono WAV)
- **Merge Time**: ~100-500ms for typical 2-5 segments
- **Disk Space**: Temporary segments cleaned up after merge
- **Memory**: No additional memory overhead (streaming approach)

---

## Alternative Approaches Considered

### 1. Single Stream Pause/Resume (Not Recommended)

**Approach**: Pause the mic stream, buffer audio, resume stream

**Issues**:
- Complex stream state management
- Risk of audio buffer corruption
- Mic package doesn't support native pause
- Would require forking/modifying `mic` package

### 2. Recording to Memory (Not Recommended)

**Approach**: Record all audio to memory buffers, write at end

**Issues**:
- High memory usage for long recordings
- Risk of memory overflow
- Node.js memory limits
- No benefit over file-based segments

### 3. Multiple WAV Headers (Not Recommended)

**Approach**: Append multiple WAV files by stripping/merging headers

**Issues**:
- Manual WAV header manipulation is error-prone
- Risk of format corruption
- FFmpeg is more reliable for this task
- No significant performance gain

---

## Success Criteria

- [ ] User can pause recording with Ctrl+Enter
- [ ] User can resume recording with Ctrl+Enter
- [ ] Multiple pause/resume cycles work correctly
- [ ] Merged audio transcribes correctly
- [ ] No perceptible quality degradation
- [ ] Paused time doesn't count toward max duration
- [ ] Clear visual indication of paused state
- [ ] Graceful error handling when FFmpeg missing
- [ ] All tests pass
- [ ] Documentation updated

---

## Future Enhancements

### Short-term
- Visual timeline showing pause points
- Playback preview of merged audio before transcription
- Customizable pause/resume shortcuts
- Pause duration indicator

### Long-term
- Segment editing (delete/reorder segments)
- Individual segment transcription preview
- Export segments separately
- Audio waveform with segment boundaries

---

## Conclusion

This implementation plan provides a robust, maintainable approach to pause/resume functionality using audio segment merging. The strategy leverages existing tools (FFmpeg), avoids complex stream manipulation, and provides a clean user experience with minimal risk of audio corruption or quality loss.

**Estimated Completion Time**: 10-14 hours
**Risk Level**: Low-Medium (depends on FFmpeg availability)
**User Impact**: High (frequently requested feature)
