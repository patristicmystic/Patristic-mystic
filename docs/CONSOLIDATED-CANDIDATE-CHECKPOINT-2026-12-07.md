# Consolidated candidate checkpoint · December 7, 2026

Started with a clean, fast-forward pull of `b87ca28` on `feature/navigation-security-candidate`. The pulled baseline passed 339 regressions and its existing CI run 47908203127 was successful.

## Changes

- The three owner preview aliases now use localhost. They previously started a tunnel after workflows that could populate private assets. The updated device protocol separates the public-content candidate checkout from the populated private checkout.
- Native audiobook status events and AppState return now share the chapter-transition path. Both invalidate a pending seek when the native chapter changes, reset end state, and update the reader, metadata and saved chapter. Returning to the app skips a same-chapter position write during an in-flight seek. Native queue advancement, background opt-in, release coverage, and explicit device narration remain as before.
- Deferred initial evaluation of Bible, Book, Prayer, Fathers, Settings, Psalter and Search screens until navigation needs them. Reused the door's native animation values across re-renders. Glass tab positioning discards stale callbacks from earlier layouts. Original artwork, timings, navigation history and colors remain in use. Startup speed has not been measured on hardware.
- All five offline Sacred Spaces scenes have a guided list of mapped viewpoints, previous/next controls and distinct material details. Added river-bank cues, Tabernacle textile detail, Solomon trim, Herodian stone courses and nave trim. The renderer rejects fully clipped faces earlier and avoids temporary per-face color arrays. Tours retain the existing offline sources, photographs and closed sanctuary boundaries. The scenes remain illustrative.
- Fathers keeps an incoming answer's pending scroll target during keyboard frame changes and protects a thread from being cleared mid-request. Existing local and mock live citation, Scripture routing and keyboard regressions remain in the suite. Community can retry a failed local preference read while writes stay disabled until a successful read.

## Private library and acceptance

- TVT audit passed exact generated-data comparison for all 27 books, 260 chapters and 7,953 verses, including 881 headings. The approved manuscript's 36 sections and 19 chapters matched the original EPUB body after normalization. The generated EPUB payload and JPEG both matched the original bytes. The companion JSON has a different embedded cover variant, and the built-in EPUB retains the original.
- No content or generated private media was added to Git. No private device content, account, community or journal data was reset. The earlier full-length and sampled audiobook alignment findings stand. Human audio review and rights approval remain separate.
- Software regressions cover the existing Community, Sonship/Journey, Prayer/Psalter, Account and journal, and Shop and Teachings flows. Live account isolation, community moderation, real purchases or videos, physical-device layout and accessibility, and native lock-screen acceptance remain open. No live service, payment or production change was initiated.

## Automated results

- Local TypeScript and all 343 regressions passed. The runtime dependency audit reported three moderate advisories and no high or critical advisories. Dependencies were left intact.
- Both audiobook ZIPs passed CRC. All 35 installed files exactly matched the prepared archive, with all 29 core narration IDs present and zero unknown recording IDs. The title page remains the sole unrecorded section.
- Consolidated runtime commit `7bd41e3` also passed TypeScript and iOS JavaScript and asset export in a separate, owner-only tracked-files checkout with no copied credentials or private inputs. Generated book, EPUB and TVT were empty in that checkout. No native build, device launch or preview server was started.
