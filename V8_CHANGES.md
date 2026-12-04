# Patristic Mystic V8 — independent development

- Conversations now retain separate in-memory threads for each signed-in user and selected historical perspective. Switching profiles no longer deletes prior exchanges. Signing out clears the Redux chat state. This is session memory, not persistent cloud history.
- Failed requests leave the original draft editable. Duplicate in-flight submissions are guarded. Only successful question/answer pairs enter history, and late results are discarded if the screen is unmounted or the session token changes.
- Client requests have a 40-second timeout and validate the answer payload. The existing server authentication and quota checks remain.
- Daily Wisdom contains 19 manuscript quotations with chapter/page attribution, expanded from the supplied December 4 manuscript.
- 15 Node tests pass, including a mocked authenticated server exchange with Isaac of Nineveh. Changed TypeScript files pass transpilation syntax checks, not full native type checking.

## Remaining requirements
Use START_HERE_V7.md for the existing environment configuration. The Expo SDK 50 baseline is old and needs an upgrade, dependency resolution, full type checking, native builds and device testing before release. No production server or accounts were provisioned in this pass. AI provider calls were mocked, not live. Real icons, cloud conversation persistence, voices, full Scripture and a photorealistic parish remain pending. The bundled web demo is still V7, not a preview of the V8 native changes. The Floot prototype is separate and unchanged.
