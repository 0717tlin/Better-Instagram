# Better Instagram

A React + TypeScript browser extension for a quieter Instagram website. Targets **Safari on iPhone** and **Chrome / Edge on desktop**, with shared page controls. This is an initial prototype, not a replacement Instagram client or an integration with Meta's feed API.

## Develop

Requires Node.js 22+ and npm.

```sh
npm install
npm run build
npm run typecheck
npm test
npm run dev
```

Open http://127.0.0.1:5173 for a settings preview. That preview saves its own local preferences; it does not modify Instagram. The actual extension uses browser-local extension storage. Rebuild after editing the manifest or HTML.

## Desktop installation

1. Run `npm run build`.
2. Open `chrome://extensions` or `edge://extensions` and enable Developer mode.
3. Choose **Load unpacked** and select this project's `dist` folder.
4. Open Instagram's website and log in there as usual. Open the extension from the browser toolbar to change settings.
5. After rebuilding, reload the extension and refresh Instagram tabs.

## iPhone Safari installation (Mac required)

The shared extension can be built on Windows, but producing and signing the iOS containing app requires macOS and Xcode. No signed iPhone app is included yet.

1. Copy or clone this project onto a Mac, install dependencies, and run `npm run build`.
2. With Xcode installed, package the extension using Apple's tool:

   ```sh
   xcrun safari-web-extension-packager /absolute/path/to/Better-Instagram/dist
   ```

   Older Xcode versions call the tool `safari-web-extension-converter`. Follow the tool's prompts and review any compatibility warnings.
3. Open the generated Xcode project. Select the iOS app target, set your development team and unique bundle identifiers, and run on an iPhone or simulator.
4. Open the containing app once. In iPhone Settings → Apps → Safari → Extensions, enable Better Instagram and allow access to instagram.com. Menu locations can vary by iOS version.
5. Open instagram.com **in Safari**. Use Safari's page menu to open the extension settings. The official Instagram app is not modified.

Public distribution requires Apple Developer Program enrollment and App Review. See [Apple's packaging instructions](https://developer.apple.com/documentation/safariservices/packaging-a-web-extension-for-safari).

## Initial behavior

- Hides Reels and Explore navigation links and puts an intentional stop on those routes, including direct links.
- Hides story trays with recognized `aria-label` attributes and links to post like counts.
- Offers a configurable viewing-time break (10 minutes by default), with an explicit option to start another session.
- Counts visible browsing time per tab; messages are exempt. Elapsed time survives refresh in that tab. Closing the tab ends the session. This is a gentle prompt, not an enforced blocker.
- Updates open Instagram tabs when settings change. Turning controls off restores the elements hidden by our stylesheet.

Instagram frequently changes its markup. Story and like selectors are intentionally conservative and may miss variants, especially other languages. Suggested posts, autoplay suppression outside pauses, notification badges, and feed pagination are not implemented. Browser back/navigation remains available during a pause.

## Privacy and verification

No backend, analytics, credential collection, feed scraping, or network requests from extension code. Only the `storage` permission and an Instagram-scoped content script are used. Preferences remain on-device; per-tab viewing time is stored in Instagram's sessionStorage and is not sensitive or tamper-proof.

Automated checks cover preference validation, route matching, selector scope against a DOM fixture, and timer eligibility. Live Instagram behavior and Safari/iPhone packaging still need device testing.

Manual checks before release:

- Sign in and complete two-factor authentication on Instagram's own page.
- Check settings on/off, reload persistence, and updates across two tabs.
- Test home, profiles, messages, photo uploads, Reels/Explore direct links, and back navigation.
- Verify a timed break, restart, message exemption, and background-tab time exclusion.
- On iPhone, check small-screen layout, website permissions, story variants, keyboard/VoiceOver navigation, and app switching.

Not affiliated with or endorsed by Instagram or Meta.
