# Audiobook device checkpoint — December 7, 2026

- Tested application candidate: 84447b9517c151b3ed8ba7b6ee642ef7ea0ea4c7; GitHub Actions run 47818430685 passed.
- Owner's iPad, Expo Go: screenshot confirms 35 recordings on device and 35 recordings imported. Original EPUB and approved cover displayed.
- Owner confirms recorded playback works; initial selection was dedication. Exact Chapter 1 alignment and full narration content still need explicit verification.
- Complete private archive was reported verified by Codespaces server (35 entries, 550.8 MiB). Do not re-import, regenerate, delete, or expose recordings.
- Remaining acceptance: playback speed on iPad after update; pause/resume and persisted position across app relaunch; automatic advance; background/lock-screen controls; airplane-mode playback; all 19 chapters and front/back matter alignment; reconcile 46 original recordings with 35 processed entries and 36 readable sections. No human review/distribution approval inferred from initial playback.
- Keep private audio and manuscript out of Git; stop temporary download server if still running. No paid builds, releases, main merge or store submissions without approval.
- Next device step: enable Lock Screen listening on iPhone, start recorded playback, lock phone, confirm audio continues and lock-screen pause/resume works. Then check saved position after relaunch.

## Subsequent device results
- iPad owner reports sleep timer works. Initially speed did not work; native Expo playback-rate correction committed at 4936fa1, regression test at c2c48e0, Actions run 47833013936 passed.
- iPhone initially showed zero recordings and Ava device narration; separate device-local import from the existing iCloud Drive ZIP succeeded, screenshot confirms 35 recordings imported. Owner subsequently confirms playback-speed test works on iPhone. No need to re-import either device.
- Production charter commit 1c9426e requires recorded audiobook availability for all users without manual import; production packaging and distribution approval remain outstanding.

## Lock-screen acceptance failure
- Owner reports lock-screen listening does not work on iPhone in Expo Go. Owner confirms audio stops completely when the iPhone is locked (not merely missing controls). Root cause remains unconfirmed.
- Reviewed app.json: expo-audio enableBackgroundPlayback is already true. RecordedPlayer configures shouldPlayInBackground and activates lock-screen metadata when enabled before playback. No source-code root cause established yet.
- Expo SDK 58 documentation requires the native audio background mode; Expo Go is a fixed native host and cannot validate our own generated native configuration. See https://docs.expo.dev/versions/v58.0.0/sdk/audio/ and https://docs.expo.dev/develop/development-builds/faq/ . Verify generated native settings and perform physical-device tests in a separately authorized standalone development build. Do not assume this alone fixes the failure. No build or submission initiated.
- Native acceptance must include screen lock, Control Center and lock-screen pause/resume, interruptions, foreground return, and cross-chapter background continuation (currently explicitly stops at track end in background). Preserve already imported files and do not remove Expo Go.

## Listening position acceptance
- Owner confirms the iPhone resumes the same chapter at the saved listening position after pausing, fully closing Expo Go and reopening the app. This specific device acceptance test passed. iPad equivalent and lock-screen continuity remain unverified/failed respectively.
- Next: verify automatic advancement with Auto-next enabled by seeking near the end of a recorded chapter and allowing playback to finish naturally; then verify airplane-mode playback without closing the Expo Go preview.

## Foreground continuous playback acceptance
- Owner confirms that advancing near the end with the +15s control and allowing the chapter to finish naturally works, including automatic transition to the next chapter in foreground on iPhone.
- Owner previously reported that dragging the progress bar triggered page navigation. Scrubber implementation commit 323ca65 and regression test commit 345d230 add a draggable, tappable, accessible seek bar with priority over main tab swipe. The owner's latest confirmation concerns the +15s/automatic advancement test; draggable bar itself is not separately confirmed on device.
- Next acceptance: airplane-mode playback in the already loaded preview, then restore network. Background playback and production packaging remain open.

## Offline playback acceptance
- Owner confirms audiobook playback and chapter selection work with Airplane Mode enabled and Wi-Fi disabled in the already loaded iPhone preview. This validates local-media playback without network, not cold-launch offline of a standalone app.
- Scrubber regression initially failed because an existing source assertion still searched for the previous seek function name; commit 361c33f updates the selector while preserving the seek-persistence assertions. Real-device scrubber verification remains outstanding.

## Scrubber physical-device refinement
- Owner reports the new draggable scrubber works, but the progress line is slightly glitchy. Navigation-priority and seek functionality passed; smoothness remains to verify.
- Commit 0a7fc24 coalesces drag updates by frame, maintains the selected display position during asynchronous seek until native status catches up (bounded fallback), and keeps the gold thumb inside the track. New regression assertions added; confirm CI and retest on iPhone/iPad. No audio files modified.

## Production preparation (not a release)
- fea99e5 removes silent device narration fallback; local inventory hydration is explicit, and the reader can choose optional system narration per section without autoplay. Retest existing recordings and missing-recording behavior.
- 130a44a and 93eeae2 add `npm run audio:release-check` and require it for the npm production build commands. Existing local manifest generator packages only reviewed recordings. The check requires the original embedded cover, each intended section reviewed against text and audio hashes with rights confirmed, and an edition-specific private `private-book-audio/release-coverage.json` listing any intentional non-core omissions (`{edition, omissions:[{id,reason}]}`). Do not create this plan by guessing. No direct EAS invocation or cloud build authorized; separate secure build-input delivery and native testing still required.
- de50530 adds a read-only `python3 scripts/audit-audiobook-archive.py` to compare the actual private ZIP with the 36-section manuscript and check CRC. Run inside existing Codespace after `npm run book:install`; no upload or review stamps. The 46-original to 35-processed mapping and listening audit remain open; archive inventory alone does not certify spoken text.
- Native iOS lock-screen failure still open: verify generated UIBackgroundModes includes audio and real native development build after owner approval. Existing Expo config enables background playback, but a native build is not yet authorized. Do not claim fixed.
