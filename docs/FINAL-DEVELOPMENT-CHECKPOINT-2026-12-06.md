# Development checkpoint — 2026-12-06

Branch: feature/door-launch. Preserve original Torn Veil artwork and approved colors. No store submission, production merge, or paid build authorized in this pass.

## Implemented in source
- Original synthesized ambient sound; opt-in recorded-track background playback and lock-screen controls. TTS and background track advancement are excluded.
- Native tab haptics, permission-based local prayer reminders, PNG quotation cards with text fallback.
- iOS Home and Lock Screen widgets using public Brenton/KJV Reference text only; 30-day timeline. Requires native extension provisioning; Expo Go and Android widgets are excluded.
- Manual account reading sync with three-way merge, conflict choice, account-scoped revision, local recovery and edition validation. Pending SQL schema: supabase/pending/reading-sync.sql. Not deployed to a live database.
- Four short primary-source selections checked against linked historical editions (Didache 1.1; Chrysostom Homily XI on John; Gregory of Nyssa On the Making of Man XVI; Cyril Commentary on John I). Added to offline Ancient Library, gallery discovery, Father Reading and local study retrieval. These are selected passages, not complete additional works. Editorial context is explicitly marked and separate from source text. Original 20-work corpus retained. Automated audit checks metadata, IDs and text presence, not equivalence to a critical edition. Full text, historical attribution, quotation, translation and territorial rights audit remains open. Do not claim a complete patristic corpus. Existing private book/TVT/recording files must be verified separately.

## Verified automated baseline
0916d4a — native audio; CI 47620640377 passed.
67179a8 — haptics, reminders, share cards; CI 47620851687 passed.
9a63727 — widgets; CI 47621247179 passed.
92711a9 — reading sync; CI 47621595753 passed.

## Required before release
1. Native iPhone/iPad development build; provision widget target and App Group; verify device/OS compatibility, native launch, haptics, theme, rotation, text sizing, accessibility, navigation and memory.
2. Test granted/denied/revoked notification permission, schedule changes/cancellation, local time-zone changes, image sharing and fallback.
3. Test actual recorded media on Lock Screen, interruption, audio ownership, termination, and restoration. Test ambient sound and no unintentional playback.
4. Verify widget rendering, timeline expiry and privacy on real devices. Android widget support is not implemented.
5. Apply pending reading sync migration first to isolated database, validate two-account RLS isolation and conflict/deletion/recovery behavior across two devices. No automatic synchronization or end-to-end encryption promised.
6. Complete theological source and licensing audit; verify private author content/recording manifests, then run private preview acceptance tests.
7. Fix any findings, obtain owner approval before distribution. No Apple/Google submission or production publication as part of this session.

## Additional source-integrity pass
All 322 original indexed excerpts matched their offline text. Because the historical Ignatius edition interleaves recensions, automatic retrieval now admits only two reviewed middle-recension excerpts (Ephesians 9 and 20). Eleven formation entries have direct offline source links. Seven others explicitly identify unavailable works. The corpus and its historical attributions still require a full scholarly audit. This is a source-only update; live study deployment remains separate.
