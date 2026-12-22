# Checkpoint 3A progress (finished 22 Dec 2026)

Dark mode, share card and installable app are built. 3B and 3C are not started.

## State
- `npm run build` passes with no warnings. `npm test` passes: 39 tests.
- Tested in the production build (`vite preview`) at 360 and 1280 px, English and Urdu, light and dark: Home, Results, the error screen, update notice, install card.
- Offline: with the server stopped, the app loaded from the service worker and the sample bill opened.
- Updates: two rebuilds in a row each showed "A new version is ready"; Update moved the page to the newest build.
- Share: the download fallback saved a 1080x1350 JPEG (about 110 kB). The browser pane has no Web Share, so the share sheet itself was not tested.
- The install card was shown with a simulated `beforeinstallprompt`; the pane never fires a real one.

## Owner
- On an Android phone with Chrome: install from the card, open the app in flight mode, try the sample bill, share the summary to WhatsApp.
- On an iPhone: Share → Add to Home Screen, check the icon, and share the summary (the share sheet needs a real device).
- After the next deploy, open the installed app: the update notice should appear once.

# Checkpoint 2B progress (finished 21 Dec 2026)

All 14 items are built. What is left needs the owner: a real phone, a real bill, and a live deploy.

## State
- `npm run build` passes. `npm test` passes: 39 tests (client, trust checks, shared backend, CORS, rate limit, all three adapters).
- One live Gemini request with the fictional sample bill went through the Node server. It read all 9 charges, 12 months and the right total, and returned no personal details. It took 22.5 s; the goal is about 20 s.
- Lighthouse, production build served locally, measured with Edge on a slow laptop: see the table.

| | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Mobile | 84 (goal 85) | 100 | 100 | 100 |
| Desktop | 96 | 100 | 100 | 100 |

Mobile performance varied between 72 and 84 across runs, because blocking time depends on how busy the laptop is. Measure the live site with [PageSpeed Insights](https://pagespeed.web.dev) for a fair number.

- JavaScript is about 186 kB gzipped (goal: under 250 kB).
- Security: the key in `.env` is not in any project file, in `dist/`, or in the git history. `.env` was never committed. `.env.example` has placeholders only.

## Not verified
- A live deploy on Netlify or Vercel. Only their build tools were run.
- The Docker image, because Docker is not installed here. Its start command works on its own.
- Safari and iPhone.

## Known issues
- Android's back button leaves the app instead of going to Home (MOBILE-PLAN.md).
- Desktop Lighthouse reports a layout shift of 0.12 on the Home bill (a good score is under 0.1). Cause not found: it did not appear in a normal browser page load. Mobile is 0.
- Vercel's builder logs `TS2688 vite/client`, but the build succeeds.
- README.md still has placeholders for the live link and the screenshot.

## PRD §15, item by item

| Item | State |
|---|---|
| Runs locally, works at phone and laptop widths | Done |
| Sample bill with no key and no network calls | Done. Zero requests recorded |
| Real bill photo within ~20 s on mobile data | **Owner.** The sample image took 22.5 s on this connection |
| All cards render, charts animate, no console errors | Done |
| Urdu: all text, right-to-left, Nastaliq, nothing broken | Done. The AI's Urdu should be read by a native reader |
| Listen in English, and Urdu where there is a voice | Built. **Owner:** check on a phone |
| Sounds after the first tap; mute works and is remembered | Built in 2A. **Owner:** check by ear on a phone |
| Every error reachable, friendly, with the sample | Done, checked in both languages. Offline was simulated, so **owner:** try flight mode |
| No API key in the repo or bundle | Done |
| README written, `.env` ignored | Done. **Owner:** live link and screenshot |
| Tested at 360, 768 and 1280 px | Done |

## Next step
Owner: follow DEPLOY.md from section 1.
