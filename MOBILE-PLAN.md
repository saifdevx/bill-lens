# Bill Lens on Google Play

A plan only. Nothing has been wrapped yet. Facts marked ✅ were read on official pages on 21 December 2026. Facts marked ⚠️ could not be verified.

## Recommendation: Trusted Web Activity (TWA)

A TWA is a small Android app that opens your own website full screen, using the phone's Chrome.

| | **PWA + TWA** (recommended) | **Capacitor** |
|---|---|---|
| Where the app runs | Your live website | Files packed inside the app |
| Updates | Deploy the website; no store update | New store release for most changes |
| Backend address | Same website, nothing to set | `VITE_API_BASE_URL` and `ALLOWED_ORIGINS` needed |
| Camera and voice | Should match Chrome ⚠️ | Android WebView. We expect no read-aloud there ⚠️ |
| Works offline at first start | Only with a service worker | Yes, for the sample bill |
| Extra work | Manifest, icons, link file | Android project, permissions, testing |

Choose TWA first, because the app is already a website and one version serves everyone. Choose Capacitor only if you later need native features, such as Google's on-device voices through a plugin.

## What each route needs

**Both**
- An HTTPS website. A free `netlify.app` address works. Decide on a custom domain before publishing, because a TWA is tied to its address.
- Icons of 192 and 512 px ✅, store screenshots, and a feature graphic.
- A privacy policy as a public **web page** (HTML, not PDF), linked on the store page **and inside the app** ✅. [PRIVACY.md](PRIVACY.md) is the text. It still has to be published as a page and linked.
- The Data safety form ✅. Bill photos leave the phone and reach Google Gemini, so declare them. Decide the exact answers while reading the form.

**TWA**
1. Add a web manifest with `name`, `icons`, `start_url` and `display: standalone` ✅. The page we read does not list a service worker as required, but does not rule it out ⚠️.
2. Build the Android app with Bubblewrap (`npm i -g @bubblewrap/cli`, `bubblewrap init --manifest=…`) ✅.
3. Publish `/.well-known/assetlinks.json` on the website, so Android trusts the app ✅. Without it, the browser bar shows. Use the fingerprint of the Play signing key, not only your upload key.
4. Test the camera button and Listen on a real phone.

**Capacitor** (version 9 is current; Android 8 or newer ✅)
1. Build with `VITE_API_BASE_URL=https://your-site`.
2. On the server, set `ALLOWED_ORIGINS=https://localhost,capacitor://localhost`. These are the default addresses of the Android and iOS apps ✅.
3. Test the camera file input and its permission.

## Play Console requirements

- One-time registration fee of **US$25** ✅. You must be 18 or older, and Google may ask for ID ✅.
- **New personal accounts** (created after 13 November 2023) must run a closed test with at least **12 testers for 14 days in a row** before going public ✅. Google then reviews the request, usually within 7 days ✅. Plan for about a month.
- New apps must target **Android 16 (API 36)** ✅.
- **AI-generated content:** Google requires a way to report offensive AI output inside the app ✅. Its examples are chatbots and image generators. Whether a bill explainer counts is unclear ⚠️. A small "Report a problem" link is a cheap way to be safe.
- Play does not allow apps that wrap someone else's website without permission ✅. This is your own website. Google also has a policy on minimum functionality, which we did not read ⚠️.

## Is the app ready to be wrapped?

| Check | State |
|---|---|
| Backend address can be changed | Ready: `VITE_API_BASE_URL` |
| Asset paths | Ready. Paths start at `/`, which suits a website, a TWA and Capacitor. A site in a subfolder would need Vite's `base` option |
| Links and addresses | No page addresses besides `/`, so nothing breaks on reload |
| Notch and gesture bar | Top bar and results button leave room for them |
| No camera support | The upload button remains |
| No speech support | The Listen button and its Home chip disappear |
| No vibration | Skipped silently |
| Back button | **Not handled.** Android's back button leaves the app instead of returning to Home. Fix before wrapping |
| Fonts | Loaded from Google Fonts. Offline, system fonts of matching size show |

## Order of work

1. Make the PWA part: manifest, icons, a small service worker, and the back button.
2. Publish the privacy policy as a page and link it in the app.
3. Build the TWA and test on two or three real phones.
4. Open the Play Console account, start the 14-day test, then request production access.

## Sources

[Play Console sign-up](https://support.google.com/googleplay/android-developer/answer/6112435) · [Testing for new personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465) · [Target API level](https://developer.android.com/google/play/requirements/target-sdk) · [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469) · [Privacy policy rules](https://support.google.com/googleplay/android-developer/answer/9859455) · [AI-generated content](https://support.google.com/googleplay/android-developer/answer/13985936) · [Webview policy](https://support.google.com/googleplay/android-developer/answer/9899034) · [Trusted Web Activity](https://developer.chrome.com/docs/android/trusted-web-activity/) · [Install criteria](https://web.dev/articles/install-criteria) · [Capacitor config](https://capacitorjs.com/docs/config) · [Capacitor Android](https://capacitorjs.com/docs/android)
