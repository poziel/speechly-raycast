import { RecordingStatus } from "./RecordingStatus";

/**
 * Recording state interface
 */
export interface RecordingState {
  status: RecordingStatus;
  duration: number;
  audioLevels: number[];
  error?: string;
}
