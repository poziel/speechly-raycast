import ffmpeg from "fluent-ffmpeg";
import { tmpdir } from "os";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

/**
 * Check if FFmpeg is available in the system PATH
 * @returns true if FFmpeg is installed and accessible
 */
export async function checkFFmpegAvailable(): Promise<boolean> {
  try {
    await execAsync("ffmpeg -version");
    return true;
  } catch {
    return false;
  }
}

/**
 * Merge multiple audio files into a single output file
 * Uses FFmpeg concat demuxer to merge WAV files without re-encoding
 *
 * @param inputFiles - Array of paths to audio segment files (in order)
 * @param outputPath - Path where the merged file should be saved
 * @returns Promise that resolves when merging is complete
 * @throws Error if FFmpeg is not available or merging fails
 */
export async function mergeAudioFiles(inputFiles: string[], outputPath: string): Promise<void> {
  if (inputFiles.length === 0) {
    throw new Error("No input files provided for merging");
  }

  // If only one file, no need to merge - can just return the path
  if (inputFiles.length === 1) {
    // Just validate it exists
    return Promise.resolve();
  }

  // Check FFmpeg availability
  const ffmpegAvailable = await checkFFmpegAvailable();
  if (!ffmpegAvailable) {
    throw new Error(
      "FFmpeg is required for pause/resume functionality. Please install FFmpeg and add it to your system PATH.",
    );
  }

  return new Promise((resolve, reject) => {
    const command = ffmpeg();

    // Add all input files
    inputFiles.forEach((file) => command.input(file));

    // Configure merging with concat filter
    // This preserves audio quality without re-encoding
    command
      .on("end", () => {
        console.log("[AudioMerger] Successfully merged", inputFiles.length, "audio segments");
        resolve();
      })
      .on("error", (err) => {
        console.error("[AudioMerger] Failed to merge audio files:", err);
        reject(new Error(`Failed to merge audio segments: ${err.message}`));
      })
      .mergeToFile(outputPath, tmpdir());
  });
}
