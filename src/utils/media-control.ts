/**
 * ⚠️ WORK IN PROGRESS - SHELVED FOR FUTURE IMPROVEMENT ⚠️
 *
 * This module contains media control functionality that has been temporarily
 * shelved due to reliability issues. The implementation is preserved here for
 * future reference and improvement.
 *
 * Current Issues:
 * - Inconsistent behavior across different media players
 * - Race conditions in state detection
 * - Potential unwanted playback triggering
 *
 * All active calls to this module have been removed from the codebase.
 * DO NOT import or use these functions until reliability issues are resolved.
 *
 * Last Updated: 2025-10-19
 */

import { execFile } from "child_process";

const PS = "powershell.exe";
const BASE = ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command"];

// Unified play/pause toggle command using keyboard event
const MEDIA_TOGGLE_CMD = `Add-Type -MemberDefinition '[DllImport("user32.dll")]public static extern void keybd_event(byte v,byte s,int f,int e);' -Name U -Namespace Win32; [Win32.U]::keybd_event(0xB3,0,0,0); Start-Sleep -Milliseconds 40; [Win32.U]::keybd_event(0xB3,0,2,0)`;

// Check if media is currently playing using Windows Media Session API
const CHECK_PLAYBACK_CMD = `
Add-Type -AssemblyName System.Runtime.WindowsRuntime;
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | ? { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' })[0];
function Await($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType);
    $netTask = $asTask.Invoke($null, @($WinRtTask));
    $netTask.Wait(-1) | Out-Null;
    $netTask.Result;
}
[Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager,Windows.Media.Control,ContentType=WindowsRuntime] | Out-Null;
$sessionManager = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]);
$currentSession = $sessionManager.GetCurrentSession();
if ($currentSession) {
    $playbackInfo = $currentSession.GetPlaybackInfo();
    $playbackStatus = $playbackInfo.PlaybackStatus;
    if ($playbackStatus -eq 'Playing') {
        Write-Output 'PLAYING';
    } else {
        Write-Output 'STOPPED';
    }
} else {
    Write-Output 'NOSESSION';
}
`.trim();

function runPS(cmd: string): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(PS, [...BASE, cmd], { windowsHide: true, maxBuffer: 1024 * 64 }, (err, stdout, stderr) => {
      if (err) return reject(new Error(stderr || err.message));
      resolve(stdout.trim());
    });
  });
}

/**
 * Check if media is currently playing
 */
async function isMediaPlaying(): Promise<boolean> {
  try {
    const result = await runPS(CHECK_PLAYBACK_CMD);
    console.log("[MediaControl] Playback state:", result);
    return result === "PLAYING";
  } catch (error) {
    console.error("[MediaControl] Failed to check playback state:", error);
    // If we can't determine state, assume nothing is playing to avoid unwanted playback
    return false;
  }
}

/**
 * Media control utility for Windows
 * Uses PowerShell to send media toggle key command via keyboard event simulation
 */

/**
 * Detect current media playback state before recording
 * @returns true if media is currently playing, false otherwise
 */
export async function detectMediaState(): Promise<boolean> {
  try {
    const isPlaying = await isMediaPlaying();
    console.log("[MediaControl] Initial media state detected:", isPlaying ? "PLAYING" : "STOPPED");
    return isPlaying;
  } catch (error) {
    console.error("[MediaControl] Failed to detect media state:", error);
    // If we can't determine state, assume nothing is playing
    return false;
  }
}

/**
 * Pause currently playing media using unified toggle command
 * Only toggles if media is actually playing
 * @returns true if media was playing and toggle was sent, false otherwise
 */
export async function pauseMedia(): Promise<boolean> {
  try {
    // First check if anything is actually playing
    const isPlaying = await isMediaPlaying();

    if (!isPlaying) {
      console.log("[MediaControl] No media playing, skipping toggle command");
      return false;
    }

    // Send unified toggle command to pause
    await runPS(MEDIA_TOGGLE_CMD);
    console.log("[MediaControl] Sent media toggle (pause)");
    return true;
  } catch (error) {
    console.error("[MediaControl] Failed to pause media:", error);
    // Don't throw - media control is optional and shouldn't break recording
    return false;
  }
}

/**
 * Restore media playback state after recording using unified toggle command
 * Only toggles if media was playing before recording started
 * @param wasPlayingBefore - whether media was playing before recording started
 */
export async function restoreMediaState(wasPlayingBefore: boolean): Promise<void> {
  try {
    // Only toggle if media was playing before
    if (!wasPlayingBefore) {
      console.log("[MediaControl] Media was not playing before, no restoration needed");
      return;
    }

    // Send unified toggle command to resume playback
    await runPS(MEDIA_TOGGLE_CMD);
    console.log("[MediaControl] Sent media toggle (restore to playing)");
  } catch (error) {
    console.error("[MediaControl] Failed to restore media state:", error);
    // Don't throw - media control is optional and shouldn't break recording
  }
}
