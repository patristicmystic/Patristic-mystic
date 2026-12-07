# Audiobook native playlist checkpoint · December 7, 2026

Continues [Pass 1](AUDIOBOOK-EBOOK-PASS-1-2026-12-07.md) from `abfad24` on `feature/navigation-security-candidate`. Repository policy is now recorded in `AGENTS.md`.

## Native playback candidate

- iOS and Android runtimes that expose Expo Audio's playlist use one native queue for a contiguous run of recorded sections. The next chapter starts through AVQueuePlayer on iOS or Media3 on Android. JavaScript updates the reader and saved position from native status events. The web path, incompatible runtimes and the existing single-track Scripture player keep their previous engine.
- Imported files retain precedence over reviewed bundle assets, and the queue stops at a missing recording. Changing chapters manually invalidates the previous queue session. Native transitions keep the player mounted and retain the existing edition-, account-, and recording-scoped position keys. Previously saved optional sections wait for the device recording inventory before the selection is validated.
- The Lock Screen listening switch configures background audio and registers native transport and 15-second seeking. Pausing in the reader leaves lock-screen controls available. Leaving the player or handing off to another speech owner pauses and clears its controls. Interruption and audio route behavior use Expo Audio's native audio session. A status guard stops a delayed OS resume after the user leaves the player or another source takes ownership.
- Both playback paths share the frame-batched, accessible scrubber. Native seek results are applied only to the same chapter. Speed is retained across native transitions, and sleep mode removes upcoming queue items so the player cannot advance after that chapter. The sleep deadline uses a JavaScript timer and a foreground/status recheck. Exact wall-clock interruption while JavaScript is suspended needs device verification.
- The queue can continue with JavaScript suspended, but refreshing chapter metadata and writing the latest saved offset depend on native events reaching JavaScript. If the process is killed before a new write, restore uses the last completed checkpoint.

## Acceptance still open

- The previous iPhone screen-lock failure remains the last physical-device result. Test an authorized native iPhone and Android candidate with screen lock, Control Center or media notification, cross-chapter continuation, scrub and transport controls, calls and audio-route changes, sleep expiry, locked termination and relaunch. Verify Auto-next off and missing media stop at the expected boundary.
- The production audio review and rights checks remain in force. The title page has no recording and its coverage decision remains open. No assets were regenerated, published or distributed.

## Full-length offline narration comparison

- Local speech recognition completed all five part introductions, the dedication and Chapters 1–3. Across these nine tracks it aligned 6,725 of 6,834 normalized reference tokens in order. It flagged 110 candidate discrepancy regions, with approximate timestamps and token ranges saved in the ignored, owner-only report. Recognition errors and editorial notation may account for some flags. The remaining 26 tracks retain the earlier sampled evidence and still need full-length comparison.
- The recordings, reference text and machine-generated evidence stayed local. Nothing in the comparison records human listening approval, a text-bound review stamp, rights confirmation or a release decision.

## Verified checks

- Runtime candidate `196e273` passed [GitHub Actions run 47869386393](https://github.com/patristicmystic/Patristic-mystic/actions/runs/47869386393), including private-path verification, TypeScript, the 327-test suite, navigation, iOS JavaScript and asset export, and the high/critical dependency gate. Local typecheck and regression checks also passed.
- Expo config introspection confirmed iOS audio background mode and Android's foreground media playback service. These are configuration and software checks. No native binary or physical-device test was performed.
- The runtime advisory check found three moderate Expo transitive findings and no high or critical findings. The private release readiness check remains blocked by the recording review, rights, and coverage requirements.
