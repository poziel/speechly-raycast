import { Clipboard, showHUD } from "@raycast/api";
import { exec } from "child_process";
import { promisify } from "util";
import { OutputMode } from "../models";
import { OutputError } from "../utils/errors";

const execAsync = promisify(exec);

/**
 * Output handler for transcribed text
 * Supports clipboard copy, paste at cursor, or both
 */
export class OutputHandler {
  /**
   * Handle output based on selected mode
   */
  async handleOutput(text: string, mode: OutputMode): Promise<void> {
    try {
      switch (mode) {
        case OutputMode.CLIPBOARD:
          await this.copyToClipboard(text);
          await showHUD("✓ Transcription copied to clipboard");
          break;

        case OutputMode.CURSOR:
          await this.pasteAtCursor(text);
          await showHUD("✓ Transcription pasted");
          break;

        case OutputMode.BOTH:
          await this.copyToClipboard(text);
          await this.pasteAtCursor(text);
          await showHUD("✓ Transcription copied and pasted");
          break;

        default:
          throw new OutputError(`Unknown output mode: ${mode}`);
      }
    } catch (error) {
      throw new OutputError(`Failed to output text: ${(error as Error).message}`);
    }
  }

  /**
   * Copy text to clipboard
   */
  private async copyToClipboard(text: string): Promise<void> {
    try {
      await Clipboard.copy(text);
    } catch (error) {
      throw new OutputError(`Failed to copy to clipboard: ${(error as Error).message}`);
    }
  }

  /**
   * Paste text at current cursor position (Windows-specific)
   */
  private async pasteAtCursor(text: string): Promise<void> {
    try {
      // First, copy to clipboard
      await Clipboard.copy(text);

      // Use PowerShell to simulate Ctrl+V paste on Windows
      // This uses Windows Forms SendKeys to send the paste command
      const powershellScript = `
        Add-Type -AssemblyName System.Windows.Forms
        Start-Sleep -Milliseconds 100
        [System.Windows.Forms.SendKeys]::SendWait("^v")
      `;

      await execAsync(`powershell -Command "${powershellScript.replace(/"/g, '\\"')}"`);
    } catch (error) {
      throw new OutputError(`Failed to paste at cursor: ${(error as Error).message}`);
    }
  }

  /**
   * Alternative paste method using VBScript (fallback for Windows)
   */
  private async pasteAtCursorVBScript(text: string): Promise<void> {
    try {
      // Copy to clipboard first
      await Clipboard.copy(text);

      // Create temporary VBScript file to send Ctrl+V
      const vbscript = `
        Set WshShell = WScript.CreateObject("WScript.Shell")
        WScript.Sleep 100
        WshShell.SendKeys "^v"
      `;

      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { tmpdir } = require("os");
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { writeFileSync, unlinkSync } = require("fs");
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { join } = require("path");

      const scriptPath = join(tmpdir(), `paste-${Date.now()}.vbs`);
      writeFileSync(scriptPath, vbscript);

      try {
        await execAsync(`cscript //nologo "${scriptPath}"`);
      } finally {
        unlinkSync(scriptPath);
      }
    } catch (error) {
      throw new OutputError(`Failed to paste using VBScript: ${(error as Error).message}`);
    }
  }
}
