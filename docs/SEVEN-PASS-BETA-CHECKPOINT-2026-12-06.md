# Seven-pass private beta checkpoint — December 6, 2026
Baseline approved by owner: 3560b50. Reviewed source head: c69387c9346794e635733faddcbdabca8b29e550. Preserve current simple design, approved door and existing themes.

## Implementation
1. Content: shared structural validation for the 36-section manuscript and 27-book TVT, per-book chapter counts, 7,953 verse IDs, formatting/notes/references; accurate install state. Actual newest private source bytes/device installation still require owner-side verification. No private manuscript or TVT uploaded.
2. Teachings: validated and deduplicated catalog, account-scoped watchlist and My Library entry. Built-in shortlist remains subject to speaker and playback review.
3. Wisdom: eleven reviewed excerpts with stable IDs and matching bundled source pages; distinguish editorial reflections, historical translations and Ignatian recension. Full theological, copyright and historical audit remains.
4. Community: gated development prototypes exist for fellowship and circles. Keep both flags false; reconcile to one canonical schema and interface before enabling either. No live schema or data changes authorized in this pass. Draft fellowship SQL uses restrictive membership policies, approved-or-own visibility, pending-only insert, column grants, own withdrawals, blocks and private reports. Draft only; not security certified.
5. Security: existing account-scoped saves, explicit reading sync and private journal consent retained. Verify RLS with enrolled/un-enrolled and anonymous users, prevent status/author forgery, rate limits, moderation queue and audit, report/block behavior, account deletion, session revocation, and conflict recovery in isolated staging before enabling community.
6. Native: existing internal preview profile, widget and background audio configuration need actual installed iOS build verification. Face ID, widgets, background audio, cold startup, memory and frame timing are not certified. No paid build or Apple submission.
7. Private beta: run TypeScript and all server tests, iOS bundle, brand and dependency checks; retest on iPhone and iPad in both themes, offline, large type, VoiceOver, reduced motion, real media interruptions and fresh installs. Record commit/device/results. Do not merge or publish without owner approval.

## Staging-only Community acceptance
- One canonical API/schema, approved moderator workflow and staffed review process.
- Server-side rate limiting and abuse prevention (not only client button locks).
- Never expose service keys to app; never use client-controlled metadata as moderator authorization.
- Explicit enrollment, consent, no private journal upload, no contact information or direct messaging in first beta.
- Use disposable users in an isolated project. Test no cross-account access, pending visibility, rejected posts, forged status, reports, blocked feed, withdrawal, account deletion and membership revocation.
- Verify schema with actual PostgreSQL tests and security advisors. Client-source tests alone cannot prove RLS.
- Keep feature flags false until all gates pass.

## Preview
Use only after latest CI passes:
```sh
git pull --ff-only origin feature/door-launch
npm run typecheck
npm run test:server
npm run preview:device
```
Stop prior Expo session first. No production publication or paid native build.
