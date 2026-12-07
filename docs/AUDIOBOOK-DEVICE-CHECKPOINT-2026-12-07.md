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
