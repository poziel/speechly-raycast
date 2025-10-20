/**
 * Audio recorder configuration options
 */
export interface AudioRecorderOptions {
  sampleRate?: number;
  frameLength?: number;
  deviceIndex?: number;
  enableSilenceDetection?: boolean;
  silenceThreshold?: number;
  silenceDuration?: number;
}
