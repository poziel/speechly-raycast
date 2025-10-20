import { existsSync, unlinkSync, createWriteStream } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import mic from "mic";
import { AudioRecorderOptions } from "../models";
import { MicrophoneAccessError, RecordingError } from "../utils/errors";
import { mergeAudioFiles } from "../utils/audio-merger";

/**
 * Audio recorder service using mic package (requires SoX)
 * Captures microphone input and provides real-time audio level data
 */
export class AudioRecorder {
  private micInstance: any = null;
  private micInputStream: any = null;
  private outputPath: string;
  private fileWriteStream: any = null;
  private startTime: number = 0;
  private audioLevelCallback?: (levels: number[]) => void;
  private isRecordingActive: boolean = false;
  private audioLevels: number[] = [];

  // Silence detection properties
  private enableSilenceDetection: boolean = false;
  private silenceThreshold: number = 0.01;
  private silenceDuration: number = 5000;
  private lastSoundTime: number = 0;
  private onSilenceDetected?: () => void;
  private silenceCheckInterval: NodeJS.Timeout | null = null;

  // Pause/resume properties
  private isPaused: boolean = false;
  private audioSegments: string[] = [];
  private currentSegmentIndex: number = 0;
  private totalPausedDuration: number = 0;
  private pauseStartTime: number = 0;

  constructor(private options: AudioRecorderOptions = {}) {
    // Generate unique temporary file path for first segment
    const timestamp = Date.now();
    this.outputPath = join(tmpdir(), `speechly-segment-${timestamp}-0.wav`);

    // Add first segment to array
    this.audioSegments.push(this.outputPath);

    // Configure silence detection
    this.enableSilenceDetection = options.enableSilenceDetection || false;
    this.silenceThreshold = options.silenceThreshold || 0.01;
    this.silenceDuration = options.silenceDuration || 5000;
  }

  /**
   * Start recording audio from microphone using mic package
   * @param initTimeoutMs - Custom initialization timeout in milliseconds (default 10000ms)
   */
  async startRecording(initTimeoutMs: number = 10000): Promise<void> {
    const diagnosticStartTime = Date.now();
    console.log(`[AudioRecorder] Starting recording initialization with ${initTimeoutMs}ms timeout`);

    try {
      this.startTime = Date.now();
      this.lastSoundTime = Date.now();
      this.audioLevels = [];
      this.isRecordingActive = true;

      console.log(`[AudioRecorder] Creating mic instance at ${Date.now() - diagnosticStartTime}ms`);
      // Create mic instance with optimal settings for Whisper
      this.micInstance = mic({
        rate: "16000", // 16kHz sample rate (Whisper optimal)
        channels: "1", // Mono
        debug: true, // Enable debug for troubleshooting
        exitOnSilence: 0, // We handle silence detection manually
        fileType: "wav",
        encoding: "signed-integer",
        bitwidth: "16",
        device: "default", // Explicitly use default device
      });
      console.log(`[AudioRecorder] Mic instance created at ${Date.now() - diagnosticStartTime}ms`);

      console.log(`[AudioRecorder] Getting audio stream at ${Date.now() - diagnosticStartTime}ms`);
      // Get input stream BEFORE starting
      this.micInputStream = this.micInstance.getAudioStream();
      console.log(`[AudioRecorder] Audio stream acquired at ${Date.now() - diagnosticStartTime}ms`);

      if (!this.micInputStream) {
        throw new RecordingError("Failed to get audio stream from microphone");
      }

      // Track if we've received any data
      let dataReceived = false;

      // Monitor audio data for real-time visualization
      this.micInputStream.on("data", (chunk: Buffer) => {
        if (!this.isRecordingActive) return;
        dataReceived = true;

        // Process audio levels every ~100ms (approximately every 10 chunks at 16kHz)
        const level = this.calculateAudioLevel(chunk);
        console.log(`[AudioRecorder] Audio level: ${level.toFixed(2)}`);
        this.audioLevels.push(level);

        // Keep last 100 samples for smooth visualization
        if (this.audioLevels.length > 100) {
          this.audioLevels.shift();
        }

        // Callback for UI updates
        if (this.audioLevelCallback) {
          console.log(
            `[AudioRecorder] Calling callback with ${this.audioLevels.length} levels, latest: ${level.toFixed(2)}`,
          );
          this.audioLevelCallback([...this.audioLevels]);
        }
      });

      // Handle stream errors
      this.micInputStream.on("error", (err: Error) => {
        console.error("Microphone stream error:", err);
        if (this.isRecordingActive) {
          this.isRecordingActive = false;
          throw new RecordingError(`Microphone stream error: ${err.message}`);
        }
      });

      // Handle stream silence (if mic package detects it)
      this.micInputStream.on("silence", () => {
        if (this.enableSilenceDetection && this.onSilenceDetected) {
          this.onSilenceDetected();
        }
      });

      // Create write stream to save audio file
      console.log(`[AudioRecorder] Creating file write stream at ${Date.now() - diagnosticStartTime}ms`);
      this.fileWriteStream = createWriteStream(this.outputPath);
      this.micInputStream.pipe(this.fileWriteStream);
      console.log(`[AudioRecorder] File write stream created and piped at ${Date.now() - diagnosticStartTime}ms`);

      // Start the microphone
      console.log(`[AudioRecorder] Starting microphone at ${Date.now() - diagnosticStartTime}ms`);
      this.micInstance.start();
      console.log(`[AudioRecorder] Microphone start() called at ${Date.now() - diagnosticStartTime}ms`);

      // Wait for mic to initialize and verify data is flowing
      console.log(`[AudioRecorder] Waiting for audio data (timeout: ${initTimeoutMs}ms)...`);
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          const elapsedTime = Date.now() - diagnosticStartTime;
          if (!dataReceived) {
            console.error(`[AudioRecorder] TIMEOUT: No audio data received after ${elapsedTime}ms`);
            reject(
              new RecordingError(
                `No audio data received from microphone after ${initTimeoutMs}ms. Check microphone permissions and ensure SoX is working properly.`,
              ),
            );
          } else {
            console.log(`[AudioRecorder] Initialization completed successfully at ${elapsedTime}ms`);
            resolve();
          }
        }, initTimeoutMs); // Use configurable timeout

        // Check every 50ms if data has been received
        const checkInterval = setInterval(() => {
          if (dataReceived) {
            const elapsedTime = Date.now() - diagnosticStartTime;
            console.log(`[AudioRecorder] First audio data received at ${elapsedTime}ms`);
            clearTimeout(timeout);
            clearInterval(checkInterval);
            resolve();
          }
        }, 50);
      });

      // Start manual silence detection if enabled
      if (this.enableSilenceDetection) {
        this.silenceCheckInterval = setInterval(() => {
          this.checkSilence();
        }, 1000);
      }
    } catch (error) {
      this.isRecordingActive = false;
      if (this.silenceCheckInterval) {
        clearInterval(this.silenceCheckInterval);
        this.silenceCheckInterval = null;
      }

      // Clean up on error
      if (this.micInstance) {
        try {
          this.micInstance.stop();
        } catch (e) {
          // Ignore
        }
        this.micInstance = null;
      }

      if (this.fileWriteStream) {
        try {
          this.fileWriteStream.end();
        } catch (e) {
          // Ignore
        }
        this.fileWriteStream = null;
      }

      // Check if it's a SoX-related error
      const errorMessage = (error as Error).message;
      if (errorMessage.includes("sox") || errorMessage.includes("ENOENT") || errorMessage.includes("spawn")) {
        throw new MicrophoneAccessError(
          "SoX (Sound eXchange) is not installed or not in PATH. Please install SoX and ensure it's accessible.",
        );
      }

      throw new RecordingError(`Failed to start recording: ${errorMessage}`);
    }
  }

  /**
   * Calculate audio level from PCM buffer (16-bit signed integer)
   * Returns RMS value scaled to 0-100 for visualization
   */
  private calculateAudioLevel(buffer: Buffer): number {
    if (buffer.length === 0) return 0;

    let sum = 0;
    const samples = buffer.length / 2; // 16-bit = 2 bytes per sample

    // Calculate RMS (Root Mean Square) of audio samples
    for (let i = 0; i < buffer.length; i += 2) {
      const sample = buffer.readInt16LE(i); // Keep as raw 16-bit value
      sum += sample * sample;
    }

    const rms = Math.sqrt(sum / samples);

    // Scale from 16-bit range (0 to ~32767) to 0-100 percentage
    // Using a more aggressive scaling factor for better sensitivity
    const percentage = (rms / 32767) * 100 * 30; // Multiply by 30 for better sensitivity

    return Math.min(100, percentage);
  }

  /**
   * Check for silence based on recent audio levels
   */
  private checkSilence(): void {
    const currentTime = Date.now();

    // Get average of last 5 audio levels
    const recentLevels = this.audioLevels.slice(-5);
    const avgLevel = recentLevels.length > 0 ? recentLevels.reduce((a, b) => a + b, 0) / recentLevels.length : 0;

    // Check if sound is detected (above threshold)
    const hasSound = avgLevel > this.silenceThreshold * 100;

    if (hasSound) {
      this.lastSoundTime = currentTime;
    } else {
      const timeSinceLastSound = currentTime - this.lastSoundTime;
      if (timeSinceLastSound >= this.silenceDuration && this.onSilenceDetected) {
        this.onSilenceDetected();
      }
    }
  }

  /**
   * Stop recording and finalize audio file
   * If multiple segments exist (from pause/resume), merges them using FFmpeg
   */
  async stopRecording(): Promise<string> {
    try {
      // If already paused, we don't have an active mic instance
      if (!this.isPaused) {
        if (!this.micInstance) {
          throw new RecordingError("No active recording");
        }

        // Stop recording
        this.isRecordingActive = false;

        if (this.silenceCheckInterval) {
          clearInterval(this.silenceCheckInterval);
          this.silenceCheckInterval = null;
        }

        // Stop the microphone
        console.log("[AudioRecorder] Stopping microphone...");
        this.micInstance.stop();

        // Finalize current segment
        await this.finalizeCurrentSegment();
      }

      console.log(`[AudioRecorder] Recorded ${this.audioSegments.length} segment(s)`);

      // If only one segment, return it directly (no merging needed)
      if (this.audioSegments.length === 1) {
        const singleSegment = this.audioSegments[0];

        // Verify file exists and has content
        if (!existsSync(singleSegment)) {
          throw new RecordingError(`Recording file was not created at ${singleSegment}`);
        }

        const fs = require("fs");
        const stats = fs.statSync(singleSegment);
        console.log(`[AudioRecorder] Single segment file size: ${stats.size} bytes`);

        if (stats.size < 100) {
          throw new RecordingError("Recording file too small. No audio was captured.");
        }

        return singleSegment;
      }

      // Multiple segments - merge them using FFmpeg
      console.log(`[AudioRecorder] Merging ${this.audioSegments.length} segments...`);
      const mergedPath = join(tmpdir(), `speechly-merged-${Date.now()}.wav`);

      await mergeAudioFiles(this.audioSegments, mergedPath);

      console.log(`[AudioRecorder] Segments merged successfully: ${mergedPath}`);

      // Clean up individual segment files
      for (const segmentPath of this.audioSegments) {
        try {
          if (existsSync(segmentPath)) {
            unlinkSync(segmentPath);
            console.log(`[AudioRecorder] Deleted segment: ${segmentPath}`);
          }
        } catch (error) {
          console.error(`[AudioRecorder] Failed to delete segment ${segmentPath}:`, error);
        }
      }

      // Verify merged file
      const fs = require("fs");
      const stats = fs.statSync(mergedPath);
      console.log(`[AudioRecorder] Merged file size: ${stats.size} bytes`);

      if (stats.size < 100) {
        throw new RecordingError("Merged recording file too small. No audio was captured.");
      }

      // Return the merged file path
      return mergedPath;
    } catch (error) {
      // Cleanup on error
      if (this.micInstance) {
        try {
          this.micInstance.stop();
        } catch (e) {
          console.error("Error stopping mic during cleanup:", e);
        }
        this.micInstance = null;
      }

      if (this.fileWriteStream) {
        try {
          this.fileWriteStream.end();
        } catch (e) {
          console.error("Error closing stream during cleanup:", e);
        }
      }

      throw new RecordingError(`Failed to stop recording: ${(error as Error).message}`);
    }
  }

  /**
   * Pause the current recording
   * Stops the current mic instance, saves the current segment, and prepares for resume
   */
  async pauseRecording(): Promise<void> {
    if (!this.isRecordingActive) {
      throw new RecordingError("Cannot pause - not currently recording");
    }

    if (this.isPaused) {
      throw new RecordingError("Recording is already paused");
    }

    try {
      // Stop silence detection
      if (this.silenceCheckInterval) {
        clearInterval(this.silenceCheckInterval);
        this.silenceCheckInterval = null;
      }

      // Stop the current mic instance
      console.log(`[AudioRecorder] Pausing recording at segment ${this.currentSegmentIndex}`);
      this.micInstance.stop();

      // Finalize current segment
      await this.finalizeCurrentSegment();

      // Update pause state
      this.isPaused = true;
      this.isRecordingActive = false;
      this.pauseStartTime = Date.now();

      console.log(`[AudioRecorder] Recording paused - segment ${this.currentSegmentIndex} saved`);
    } catch (error) {
      throw new RecordingError(`Failed to pause recording: ${(error as Error).message}`);
    }
  }

  /**
   * Resume recording after a pause
   * Starts a new recording segment
   */
  async resumeRecording(): Promise<void> {
    if (!this.isPaused) {
      throw new RecordingError("Cannot resume - recording is not paused");
    }

    try {
      // Calculate total paused duration
      this.totalPausedDuration += Date.now() - this.pauseStartTime;

      // Increment segment index
      this.currentSegmentIndex++;

      // Create new segment file path
      const timestamp = Date.now();
      const segmentPath = join(tmpdir(), `speechly-segment-${timestamp}-${this.currentSegmentIndex}.wav`);
      this.audioSegments.push(segmentPath);
      this.outputPath = segmentPath;

      console.log(`[AudioRecorder] Resuming recording - starting segment ${this.currentSegmentIndex}`);

      // Start new segment
      await this.startNewSegment(segmentPath);

      // Update state
      this.isPaused = false;
      this.isRecordingActive = true;
      this.lastSoundTime = Date.now();

      console.log(`[AudioRecorder] Recording resumed - segment ${this.currentSegmentIndex} active`);
    } catch (error) {
      throw new RecordingError(`Failed to resume recording: ${(error as Error).message}`);
    }
  }

  /**
   * Helper: Finalize the current audio segment
   * Closes the file write stream and waits for file system sync
   */
  private async finalizeCurrentSegment(): Promise<void> {
    if (this.fileWriteStream) {
      await new Promise<void>((resolve) => {
        this.fileWriteStream.end(() => {
          console.log(`[AudioRecorder] Segment ${this.currentSegmentIndex} finalized`);
          resolve();
        });
      });
      this.fileWriteStream = null;
    }

    // Wait for file system sync
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  /**
   * Helper: Start a new segment recording
   * Creates a new mic instance and file write stream for the new segment
   */
  private async startNewSegment(segmentPath: string): Promise<void> {
    // Create new mic instance
    this.micInstance = mic({
      rate: "16000",
      channels: "1",
      debug: true,
      exitOnSilence: 0,
      fileType: "wav",
      encoding: "signed-integer",
      bitwidth: "16",
      device: "default",
    });

    // Get new stream
    this.micInputStream = this.micInstance.getAudioStream();

    if (!this.micInputStream) {
      throw new RecordingError("Failed to get audio stream for new segment");
    }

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

    // Re-attach error listeners
    this.micInputStream.on("error", (error: Error) => {
      console.error("[AudioRecorder] Microphone stream error:", error);
    });

    // Start recording
    this.micInstance.start();
    console.log(`[AudioRecorder] New segment recording started: ${segmentPath}`);

    // Restart silence detection if enabled
    if (this.enableSilenceDetection && this.onSilenceDetected) {
      this.silenceCheckInterval = setInterval(() => {
        this.checkSilence();
      }, 100);
    }
  }

  /**
   * Get current recording duration in milliseconds (excluding paused time)
   */
  getDuration(): number {
    if (!this.startTime) return 0;

    const currentTime = Date.now();
    const elapsedTime = currentTime - this.startTime;

    // If paused, calculate paused duration up to now
    const currentPausedDuration = this.isPaused
      ? this.totalPausedDuration + (currentTime - this.pauseStartTime)
      : this.totalPausedDuration;

    return elapsedTime - currentPausedDuration;
  }

  /**
   * Get current audio levels for visualization
   */
  getAudioLevels(): number[] {
    return [...this.audioLevels];
  }

  /**
   * Set callback for real-time audio level updates
   */
  onAudioLevel(callback: (levels: number[]) => void): void {
    this.audioLevelCallback = callback;
  }

  /**
   * Set callback for silence detection
   */
  onSilence(callback: () => void): void {
    this.onSilenceDetected = callback;
  }

  /**
   * Check if currently recording
   */
  isRecording(): boolean {
    return this.isRecordingActive;
  }

  /**
   * Check if recording is paused
   */
  getIsPaused(): boolean {
    return this.isPaused;
  }

  /**
   * Clean up temporary recording file and resources
   */
  cleanup(): void {
    // Stop recording if active
    if (this.isRecordingActive && this.micInstance) {
      try {
        this.micInstance.stop();
      } catch (error) {
        console.error("Error stopping microphone:", error);
      }
      this.micInstance = null;
    }

    this.isRecordingActive = false;

    if (this.silenceCheckInterval) {
      clearInterval(this.silenceCheckInterval);
      this.silenceCheckInterval = null;
    }

    if (this.fileWriteStream) {
      try {
        this.fileWriteStream.end();
      } catch (error) {
        console.error("Error closing file stream:", error);
      }
      this.fileWriteStream = null;
    }

    // Delete all temporary segment files
    for (const segmentPath of this.audioSegments) {
      if (existsSync(segmentPath)) {
        try {
          unlinkSync(segmentPath);
          console.log(`[AudioRecorder] Deleted segment during cleanup: ${segmentPath}`);
        } catch (error) {
          console.error(`Failed to delete segment ${segmentPath}:`, error);
        }
      }
    }
  }

  /**
   * Get list of available audio devices
   */
  static getAudioDevices(): string[] {
    return ["Default Microphone"];
  }
}
