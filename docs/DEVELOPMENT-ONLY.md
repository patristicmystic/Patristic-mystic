# Private development and device acceptance

Use `feature/navigation-security-candidate` and record the exact tested commit. Obtain owner approval before a main merge, paid build, production deployment, publication, store submission or external distribution of private assets.

## Prepare a device candidate

1. Check the working tree and read [AGENTS.md](../AGENTS.md). Preserve the populated private checkout, generated inputs and existing device-local imports.
2. Create a separate clean checkout of the verified feature commit for preview. Keep it free of private sources, generated private assets and copied credentials. Run `npm ci`, `npm run typecheck` and `npm test`.
3. The preview aliases bind to localhost. Use a device or simulator with an authorized connection to the development host. Never add a public tunnel or expose the private checkout. If local content is needed, use the app's on-device Files import and retain existing installed copies.
4. Record the operating system, device model, exact commit, import state and observed result. Exercise small-screen and iPad layouts, VoiceOver and larger text, cold and warm launch, and offline reopening. Record keyboard behavior and round-trip Scripture navigation in Fathers. Check scroll, orientation and all five Sacred Spaces tours.
5. For audio, check a paused and playing seek, saved chapter and offset, speed, sleep boundary, screen lock and remote transport. Exercise chapter advancement, interruptions and recovery in an authorized native binary. Expo Go and JavaScript export cannot establish native background acceptance.

## Release gates

Physical-device and accessibility acceptance, account and journal isolation, secure feature-gated service configuration, prayer source and license review, complete offline library acceptance and recording rights are open. Preserve the existing audio release gate and exact source assets. No production service or store submission is part of this workflow.
