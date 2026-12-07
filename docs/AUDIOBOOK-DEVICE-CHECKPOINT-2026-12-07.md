# Audiobook device checkpoint — December 7, 2026

- Tested application candidate: 84447b9517c151b3ed8ba7b6ee642ef7ea0ea4c7; GitHub Actions run 47818430685 passed.
- Owner's iPad, Expo Go: screenshot confirms 35 recordings on device and 35 recordings imported. Original EPUB and approved cover displayed.
- Owner confirms recorded playback works; initial selection was dedication. Exact Chapter 1 alignment and full narration content still need explicit verification.
- Complete private archive was reported verified by Codespaces server (35 entries, 550.8 MiB). Do not re-import, regenerate, delete, or expose recordings.
- Remaining acceptance: playback speed; pause/resume and persisted position across app relaunch; automatic advance; background/lock-screen controls; airplane-mode playback; all 19 chapters and front/back matter alignment; reconcile 46 original recordings with 35 processed entries and 36 readable sections. No human review/distribution approval inferred from initial playback.
- Keep private audio and manuscript out of Git; stop temporary download server if still running. No paid builds, releases, main merge or store submissions without approval.
- Next device step: play Chapter 1, change speed to 1.25x if available, pause and resume; report result before next test.
