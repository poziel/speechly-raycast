# Microphone Package Research & Evaluation

## Overview

This document evaluates available npm packages for microphone input handling in Node.js/Electron environments, specifically for the Raycast Speech-to-Text extension on Windows.

---

## Current Implementation: `mic` Package

**Package:** https://www.npmjs.com/package/mic
**Version:** Latest stable
**GitHub:** https://github.com/ashishbajaj99/mic

### Current State Analysis

**Pros:**
- ✅ Simple API for recording
- ✅ Real-time audio stream access
- ✅ Supports PCM audio output
- ✅ Works on Windows, macOS, Linux
- ✅ Currently functional in the codebase

**Cons:**
- ❌ **Requires SoX external dependency** (must be installed separately)
- ❌ **No native pause/resume support**
- ❌ Last updated 3+ years ago (maintenance concerns)
- ❌ Limited documentation
- ❌ No built-in audio level detection (we're simulating it)
- ❌ SoX installation friction for users

### Dependencies Required

```bash
# Windows
choco install sox

# Or manual installation + PATH configuration
```

---

## Alternative Packages Evaluated

### 1. ❌ `node-record-lpcm16`

**Package:** https://www.npmjs.com/package/node-record-lpcm16
**Status:** NOT RECOMMENDED

**Pros:**
- Simple API similar to `mic`
- Supports multiple platforms

**Cons:**
- ❌ **Also requires SoX dependency** (same issue as current)
- ❌ No significant advantages over current `mic` package
- ❌ No pause/resume support
- ❌ Unmaintained (last update 4+ years ago)

**Conclusion:** No improvement over current solution.

---

### 2. ❌ `recorder-js` / `recorder`

**Package:** https://www.npmjs.com/package/recorder-js
**Status:** NOT SUITABLE FOR NODE.JS

**Issue:**
- **Browser-only package** (uses Web Audio API)
- Requires `MediaRecorder` API from browser
- Cannot be used in Node.js/Electron backend

**Conclusion:** Not applicable for our use case.

---

### 3. ❌ `wav-recorder`

**Package:** https://www.npmjs.com/package/wav-recorder
**Status:** BROWSER-ONLY

**Issue:**
- Designed for browser environments
- Uses WebAudio API
- No Node.js compatibility

**Conclusion:** Not suitable for Raycast extension.

---

### 4. ❌ `node-mic` (Native Addon)

**Package:** Various forks exist
**Status:** NOT COMPATIBLE WITH RAYCAST

**Issue:**
- Native Node.js addon (.node files)
- **Raycast extensions don't support native addons** due to esbuild limitations
- GitHub Issue #135 on raycast/extensions confirms this

**Conclusion:** Cannot be used in Raycast environment.

---

### 5. ❌ `@picovoice/pvrecorder-node`

**Package:** https://www.npmjs.com/package/@picovoice/pvrecorder-node
**Status:** INCOMPATIBLE

**Already attempted** according to CLAUDE.md:
> "Second approach (attempted, failed):
> - Tried @picovoice/pvrecorder-node (PvRecorder)
> - Native Node.js addon that bundles PortAudio
> - **Failed:** Raycast extensions don't support native addons (.node files) due to esbuild limitations"

**Conclusion:** Confirmed incompatible.

---

### 6. ⚠️ `audio-recorder-polyfill` + `node-microphone`

**Packages:**
- https://www.npmjs.com/package/node-microphone
- Various polyfills

**Status:** COMPLEX, UNPROVEN

**Issues:**
- Still requires external dependencies (ALSA/PulseAudio on Linux, Core Audio on macOS)
- Unclear Windows support
- No significant advantage over SoX-based approach
- Additional complexity

**Conclusion:** Not worth the migration effort.

---

### 7. ✅ **PowerShell-Based Custom Implementation** (RECOMMENDED ALTERNATIVE)

**Approach:** Use Windows native audio APIs via PowerShell

#### Concept

Instead of relying on npm packages with external dependencies, use Windows built-in capabilities:

```powershell
# Windows Speech API for recording
Add-Type -AssemblyName System.Speech
$recognizer = New-Object System.Speech.Recognition.SpeechRecognitionEngine
$recognizer.SetInputToDefaultAudioDevice()
```

**OR**

Use NAudio via PowerShell (requires .NET, which Windows has):

```powershell
Add-Type -Path "path\to\NAudio.dll"
# Use NAudio for recording
```

#### Pros
- ✅ **No external dependencies** (uses Windows built-in .NET)
- ✅ No SoX installation required
- ✅ Native Windows audio API access
- ✅ Can implement pause/resume at API level
- ✅ Stays within Raycast constraints

#### Cons
- ❌ Requires custom implementation (more code)
- ❌ PowerShell overhead (but we're already using it)
- ❌ Windows-only (but this extension is already Windows-specific)

#### Implementation Effort
- **Estimated Time:** 8-12 hours
- **Risk:** Medium
- **Benefit:** Eliminates SoX dependency entirely

---

### 8. ✅ **Keep Current `mic` + FFmpeg for Pause/Resume** (RECOMMENDED)

**Approach:** Keep `mic` package, implement pause/resume via stop-start-merge strategy

#### Pros
- ✅ **Minimal change to working code**
- ✅ Proven to work in current setup
- ✅ FFmpeg is more common than SoX (easier installation)
- ✅ Can implement pause/resume without package change
- ✅ Lower risk than full rewrite

#### Cons
- ❌ Still requires SoX dependency
- ❌ Still requires FFmpeg for pause/resume

#### Implementation
- Already documented in `PAUSE_RESUME_IMPLEMENTATION_PLAN.md`
- Use segment recording + merging approach
- No package change needed

---

## Comparison Matrix

| Package/Approach | Native Addon | External Deps | Pause/Resume | Maintenance | Raycast Compatible | Recommendation |
|------------------|-------------|---------------|--------------|-------------|-------------------|----------------|
| `mic` (current) | ❌ No | ✅ SoX | ❌ No | ⚠️ Old | ✅ Yes | ⭐ Keep |
| `node-record-lpcm16` | ❌ No | ✅ SoX | ❌ No | ❌ Dead | ✅ Yes | ❌ No advantage |
| `recorder-js` | ❌ No | ❌ None | ✅ Yes | ✅ Active | ❌ Browser only | ❌ Not applicable |
| `@picovoice/pvrecorder-node` | ✅ Yes | ❌ None | ✅ Yes | ✅ Active | ❌ No | ❌ Incompatible |
| PowerShell Custom | ❌ No | ❌ None | ✅ Yes | ⚠️ DIY | ✅ Yes | ⚠️ Consider |
| `mic` + FFmpeg (segments) | ❌ No | ✅ SoX, FFmpeg | ✅ Yes | ⚠️ Old | ✅ Yes | ⭐⭐ Recommended |

---

## Final Recommendation

### **Option A: Keep `mic` + Implement Segment-Based Pause/Resume** ⭐⭐ RECOMMENDED

**Rationale:**
1. Current `mic` package works reliably
2. No native addon issues
3. Pause/resume can be implemented via stop-start-merge (see `PAUSE_RESUME_IMPLEMENTATION_PLAN.md`)
4. Lower risk than full rewrite
5. FFmpeg is widely available and easier to install than some alternatives

**Action Items:**
- ✅ Keep using `mic` package
- ✅ Implement pause/resume via audio segment merging
- ✅ Add FFmpeg dependency (for merging)
- ✅ Improve SoX installation documentation

**Dependencies:**
```json
{
  "mic": "^2.1.2",
  "fluent-ffmpeg": "^2.1.2",
  "@types/fluent-ffmpeg": "^2.1.21"
}
```

**User Installation:**
```bash
# SoX (required for mic package)
choco install sox

# FFmpeg (required for pause/resume)
choco install ffmpeg
```

---

### **Option B: PowerShell-Based Custom Implementation** ⚠️ FUTURE CONSIDERATION

**When to Consider:**
- If SoX dependency becomes a major user friction point
- If we want to eliminate all external dependencies
- If we have 8-12 hours for a rewrite

**Advantages:**
- Zero external dependencies
- Native Windows integration
- Better long-term maintainability
- Potentially better pause/resume support

**Disadvantages:**
- Significant development effort
- Custom code maintenance burden
- Windows-only (but extension is already Windows-only)

---

## Implementation Path Forward

### Short Term (Recommended)
1. **Keep current `mic` package** - It works reliably
2. **Implement pause/resume** via segment merging (see detailed plan)
3. **Improve documentation** for SoX and FFmpeg installation
4. **Add detection/error messages** if dependencies are missing

### Long Term (Optional)
1. **Evaluate PowerShell implementation** if SoX becomes a problem
2. **Monitor npm ecosystem** for new, better packages
3. **Consider Raycast native audio APIs** if they become available

---

## SoX vs FFmpeg Comparison

| Tool | Purpose | Installation | Size | Ecosystem |
|------|---------|-------------|------|-----------|
| SoX | Audio recording | Required for `mic` | ~10MB | Older, stable |
| FFmpeg | Audio processing | Required for pause/resume | ~50MB | Modern, widely used |

**Note:** FFmpeg can potentially replace SoX for recording too, but:
- Would require complete rewrite of recording logic
- `mic` package provides convenient abstraction
- Risk of introducing bugs
- Not worth the effort unless SoX becomes unavailable

---

## Conclusion

**Primary Recommendation:** Keep `mic` package, implement pause/resume via segment merging

**Reasoning:**
1. ✅ Proven to work in current setup
2. ✅ No Raycast compatibility issues
3. ✅ Lower risk than alternatives
4. ✅ Pause/resume achievable without package change
5. ✅ Focus effort on features, not package migration

**Alternative:** PowerShell-based implementation is viable but should only be considered if:
- SoX dependency becomes a major blocker
- Users report frequent installation issues
- We have dedicated time for a rewrite (8-12 hours)

**Not Recommended:**
- Native addon packages (Raycast incompatible)
- Browser-only packages (not applicable)
- Packages requiring same dependencies as current (no improvement)

---

## Additional Resources

### Current Implementation Reference
- `src/services/audio-recorder.ts` - Current mic package usage
- `CLAUDE.md` - Previous attempts and constraints
- `PAUSE_RESUME_IMPLEMENTATION_PLAN.md` - Pause/resume strategy

### External Documentation
- SoX: https://sox.sourceforge.net/
- FFmpeg: https://ffmpeg.org/
- mic package: https://github.com/ashishbajaj99/mic
- Raycast Extension Guidelines: https://developers.raycast.com/

### PowerShell Audio APIs
- System.Speech: https://docs.microsoft.com/en-us/dotnet/api/system.speech
- NAudio: https://github.com/naudio/NAudio (could be loaded via PowerShell)

---

**Last Updated:** 2025-10-19
**Status:** Research Complete
**Decision:** Proceed with Option A (Keep mic + Segment-based pause/resume)
