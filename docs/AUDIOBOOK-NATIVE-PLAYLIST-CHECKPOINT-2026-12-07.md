# Audiobook native playlist checkpoint · December 7, 2026

Continues [Pass 1](AUDIOBOOK-EBOOK-PASS-1-2026-12-07.md) from `abfad24` on `feature/navigation-security-candidate`. Repository policy is now recorded in `AGENTS.md`.

## Native playback candidate

- iOS and Android runtimes that expose Expo Audio's playlist use one native queue for a contiguous run of recorded sections. The next chapter starts through AVQueuePlayer on iOS or Media3 on Android. JavaScript updates the reader and saved position from native status events. The web path, incompatible runtimes and the existing single-track Scripture player keep their previous engine.
- Imported files retain precedence over reviewed bundle assets, and the queue stops at a missing recording. Changing chapters manually invalidates the previous queue session. Native transitions keep the player mounted and retain the existing edition-, account-, and recording-scoped position keys. Previously saved optional sections wait for the device recording inventory before the selection is validated.
- The Lock Screen listening switch configures background audio and registers native transport and 15-second seeking. Pausing in the reader leaves lock-screen controls available. Leaving the player or handing off to another speech owner pauses and clears its controls. Interruption and audio route behavior use Expo Audio's native audio session.
- Both playback paths share the frame-batched, accessible scrubber. Native seek results are applied only to the same chapter. Speed is retained across native transitions, and sleep mode removes upcoming queue items so the player cannot advance after that chapter. The sleep deadline uses a JavaScript timer and a foreground/status recheck. Exact wall-clock interruption while JavaScript is suspended needs device verification.
- The queue can continue with JavaScript suspended, but refreshing chapter metadata and writing the latest saved offset depend on native events reaching JavaScript. If the process is killed before a new write, restore uses the last completed checkpoint.

## Acceptance still open

- The previous iPhone screen-lock failure remains the last physical-device result. Test an authorized native iPhone and Android candidate with screen lock, Control Center or media notification, cross-chapter continuation, scrub and transport controls, calls and audio-route changes, sleep expiry, locked termination and relaunch. Verify Auto-next off and missing media stop at the expected boundary.
- The production audio review and rights checks remain in force. The title page has no recording and its coverage decision remains open. No assets were regenerated, published or distributed.
