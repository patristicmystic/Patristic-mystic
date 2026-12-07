# Audiobook and ebook completion · Pass 1

Development on `feature/navigation-security-candidate`, following the completion charter and reconciliation checkpoint. The prior documentation commit is `b4128de`. No repository or ancestor `AGENTS.md` was present in the mounted Codespace at review time.

## Approved source and installed assets

- Owner-supplied EPUB and complete JSON are present under owner-only, Git-ignored `private-manuscript/`. The EPUB ZIP CRC and author-edition parser passed, including the expected title, creator, original artwork, spine, contents and all 19 chapters. Agreement between the two owner-supplied files is verified. There was no independent publisher signature to verify.
- All 36 JSON sections match the EPUB body in sequence with complete token coverage after Unicode NFC and whitespace normalization. No text discrepancy was found within this scope. The EPUB's cover and navigation pages are separate from the compared body. The formatted EPUB retains its navigation and original layout markup for the existing reader.
- The JSON embeds a 1,100 × 1,594 JPEG. The EPUB embeds a different, 1,600 × 2,319 JPEG. The uploaded JSON remains unchanged. The generated formatted EPUB and cover are byte-identical to the original EPUB and its embedded cover. The exact cover is available on the featured ebook and audiobook surfaces, with the bundled cover as a Today fallback where the native asset URI is supported.
- `npm run book:install -- --require-book --require-epub` installed all 36 readable sections into the ignored app inputs. `npm run book:audit` passed exact parsed-package readback. A clean install with these inputs can obtain the formatted EPUB automatically, and existing on-device imports keep precedence. CI with no private sources emits empty inputs and keeps the existing import path. Strict preparation requires the original EPUB and compares its text with the selected manuscript.
- Source files, derived assets and private audit reports remain outside Git. No private files were sent to a transcription service or Supabase.

## Recordings and release coverage

- Prepared ZIP CRC and original ZIP CRC passed. All 35 installed MP3s exactly match the prepared archive, and the earlier SHA-256 and packet comparison accounts for all 46 originals. The 35 track IDs map to the manuscript in order, with no unknown recordings and all 29 core IDs present. The title page is the sole readable section without a prepared track and is outside the core set. An intentional release omission still requires an explicit coverage decision.
- The release gate correctly rejects the current private audio set. All 35 files lack approved text-bound review evidence and rights records, and no edition-specific coverage plan is present. The gate currently labels missing text stamps as `textMismatch`. That status alone supplies no evidence of spoken discrepancies. No text stamps, listening approvals or rights confirmations were created. The built-in audio manifest remains empty. Existing device imports remain available, and device narration requires explicit selection.
- Use `python3 scripts/audit-manuscript-epub.py`, `npm run book:audit`, `python3 scripts/audit-audiobook-archive.py` and `npm run audio:release-check` to reproduce the corresponding checks. The last command remains an expected release blocker.

## Background playback investigation

- The audiobook screen mounts a player per section and advances in JavaScript only while active. Expo Audio's installed iOS playlist implementation uses a native AVQueuePlayer and can advance the queue without foreground JavaScript. The app has not switched to that queue.
- A queue integration must preserve chapter and offset restoration, track identity across bundles and device imports, sleep timer behavior, speed, remote controls, focus and interruption handling, and stop at missing media or when auto-next is disabled. Native iOS and Android config were previously verified by introspection. The prior iPhone screen-lock failure remains unresolved. A native device retest and a separate queue implementation remain open. No device acceptance or paid build occurred.

## Independent offline narration samples

- FFmpeg decoded all 35 prepared MP3s end to end with zero decode errors.

- Local Faster Whisper base.en processed 93 windows across all 35 MP3s decoded locally to PCM. Tracks above 33 seconds were sampled near the start, middle and end. Short tracks were sampled from the beginning. Each window was up to 22 seconds. No manuscript, narration or transcript was sent to an external service.
- All 93 samples met the same criterion. The expected section had the strongest evidence and at least two matching four-word sequences unique to that manuscript section. No sample was flagged for a wrong section. The private report contains section IDs, offsets and scores without transcripts.
- This identifies the spoken section at the sampled points. It leaves the intervening words, exact omissions, pronunciation and rights for separate review. It does not satisfy the human-reviewed release gate.

## Regression results

- Local typecheck and all 324 regression tests passed. Runtime commit `cf3d7e3` passed [CI run 47865030559](https://github.com/patristicmystic/Patristic-mystic/actions/runs/47865030559), including tracked-path verification, typecheck, regressions, navigation, iOS JavaScript and asset export, and the high/critical dependency gate. The CI checkout has empty private inputs.
- The local npm audit reported three moderate findings in the Expo fingerprint/minimatch dependency chain and no high or critical findings. Dependencies were left unchanged.
- A separate local iOS JavaScript and asset export with the private inputs succeeded inside the ignored, owner-only intake directory. The complete original EPUB payload is present in the exported Hermes bundle, and the exported JPEG matches the EPUB cover byte for byte. No native build, device launch or external publication was involved.
