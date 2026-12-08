# Private native iOS acceptance

The first device artifact should be an ad hoc, standalone iOS build using the existing `preview` profile. It runs without Metro. Install the complete library directly from owner-controlled Files on each device. The cloud receives reviewed application source and approved public assets only.

## Prepare and sign

1. Confirm the owner’s Apple Developer team, Expo organization, available iOS build quota and attachment to the intended Expo project. The repository does not declare an EAS project ID. When linking is authorized, review and commit the intended project ID before staging again. Keep the preview environment free of private content and credentials.
2. Run `node scripts/prepare-owner-ios-source.cjs HEAD` and use the newly printed directory. The command exports the committed tree, rejects prohibited paths and links, and omits the legacy distribution ZIP. Keep the directory local and check it for credentials and private content. Inspect the actual EAS upload archive locally using `EAS_NO_VCS=1 npx --yes eas-cli@latest build:inspect --platform ios --stage archive --profile preview --output /path/to/private-inspection-directory`. Inspect the file list and credential scan before any upload. Stage again after changes.
3. After approval, register the physical iPhone and iPad using an owner-authenticated `eas device:create` flow. Open the registration link in Safari on each device. Keep UDIDs and signing details private. Provision both devices under the same Apple team for `com.patristicmystic.app`. Preserve any existing signing identity and provisioning when applicable.
4. After approval, disable unauthenticated access to internal builds in Expo project settings. From the reviewed staging directory run `EAS_NO_VCS=1 npx --yes eas-cli@latest build --platform ios --profile preview`. Use the owner-authenticated installation link and enable Developer Mode as prompted. One ad hoc build can cover both registered devices.
5. For native debugging later, separately authorize adding `expo-dev-client` and an internal development-client profile. Use private LAN Metro for debugging from a source-only checkout. Use the standalone ad hoc build for offline acceptance.

[Expo upload archive](https://docs.expo.dev/build-reference/project-upload/) · [Expo internal distribution](https://docs.expo.dev/build/internal-distribution/) · [Developer Mode](https://docs.expo.dev/guides/ios-developer-mode/)

## Install the real library

Use existing owner copies in Files, or transfer locally by AirDrop or cable. Preserve the source files and any installed app. Expo Go and a standalone install have separate storage. For future update testing, use the same bundle identifier and signing team and install in place without deleting the app.

- In Book, import the complete manuscript JSON and original EPUB. Open the title, confirm the approved cover and use the EPUB reader.
- In Bible, use the private library import to install the verified Torn Veil Translation file. Confirm the app identifies the translation correctly.
- In Book, open the audiobook library and import the verified prepared ZIP. Confirm 35 playable tracks and the silent title page. Open the audiobook and explicitly enable Lock Screen listening for that test.
- Repeat on both devices. Reopen in airplane mode and repeat after a cold launch. Preserve a known bookmark, reading offset and audiobook position, then verify they survive a same-identity upgrade when a second build is authorized.

## Physical acceptance

- Review startup and the single door, all six tabs in both swipe directions, historical edge back, the sanctuary drawer, slider ownership and rotation during a gesture.
- Test portrait, landscape, iPad Split View, large text, VoiceOver, Reduce Motion and floating/undocked keyboards. Check readers, notes, highlights, book search, Greek study, footnotes, Fathers citations and keyboard focus.
- Listen offline, seek near section ends, change speed, exercise 15-second skips and let chapters advance with the screen locked. Test Control Center and Lock Screen metadata, exact cover, headphones, Bluetooth, interruptions and recovery, sleep timer, reopen and saved position. Verify title order through the full manifest. Record results per device and iOS version.
- Verify Sacred Spaces gestures and frame pacing on both devices, tour narration, progress and fallback after a viewer failure. Review account isolation and deletion separately with two authorized nonproduction accounts once a staging backend is available.

## Costs and TestFlight

Apple Developer Program membership is US$99 per year or local equivalent unless already active. Expo lists up to 15 low-priority iOS builds per month on Free and Starter at US$19 per month with US$45 in build credits. Check remaining quota before approving a build. No purchase or build was made for this pass.

TestFlight needs a separately approved store-signed build, App Store Connect access and submission authorization. Builds expire after 90 days and external testing may require beta review. Keep the audiobook release gate closed until documented human review and distribution rights are cleared. TestFlight preparation also requires the privacy and moderation review, account deletion verification, support details and store materials. Keep private content out of the cloud workflow unless separately authorized.

[Apple Developer Program](https://developer.apple.com/programs/) · [Expo pricing](https://expo.dev/pricing) · [Apple TestFlight overview](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/)
