# Checkpoint 2B progress (stopped 21 Dec 2026, usage limit)

`npm run build` passes. `npm test` passes (17 of 17). Nothing is committed.

## Done
- **6. Shared backend.** `server/` holds all Gemini logic and uses only standard Request, Response and fetch. Files: `analyze.ts` (handler), `gemini.ts`, `prompt.ts`, `schema.ts` (moved from `netlify/edge-functions/lib/`), `errors.ts`, `guard.ts`, `settings.ts`. Adapters: `netlify/edge-functions/analyze.ts` (path and Netlify rate limit now set in its `config`, and removed from `netlify.toml`); `api/analyze.ts` + `vercel.json` (Node runtime, maxDuration 120, supportsCancellation); `server/node.mjs` (plain Node, `/healthz`, `TRUST_PROXY`); `Dockerfile`, `.dockerignore`. Checked: `netlify build --offline` bundles the function. Vercel's own builder (`@vercel/node`, run in a scratch folder) built it and the result answered correctly. The Docker image was not built, because Docker is not installed here.
- **7. API address.** `VITE_API_BASE_URL` is read by `apiUrl()` in `src/lib/analyzeBill.ts` and typed in `src/vite-env.d.ts`.
- **8. CORS and limits.** `ALLOWED_ORIGINS`, preflight, POST only, size limit, and an in-memory per-IP limit (`RATE_LIMIT_PER_MINUTE`, default 10, 0 turns it off) live in `server/guard.ts` and `server/settings.ts`.
- **1. Error states.** New codes: TOO_LARGE, QUOTA, OFFLINE, UNREACHABLE, TIMEOUT, INTERRUPTED (NETWORK was removed). Each has English and Urdu text, an icon, a retry or picker, and the sample. The low-confidence banner has buttons (`LowConfidence.tsx`), the slow message offers the sample, and `SampleButton.tsx` is shared. The PDF limit is now 3 MB. Every case was checked in the browser in both languages with `npm run mock`, a fake-Gemini backend; pick a case at http://localhost:8787/mock. Offline was checked by faking `navigator.onLine`.
- **2. Privacy, partly.** The Home note now says Google may use the bill (free tier). Only language and mute are stored. The server logs only error codes.
- **3. Quality, partly.** Guideline fixes are applied: safe-area insets in TopBar, `touch-action`, hover on PrimaryButton, the magnifier stops after 2 rounds, `translate="no"`. Fonts load without blocking. `public/robots.txt` added.

## In progress: item 3, performance
- Lighthouse on `vite preview`, run with local Edge because Chrome is not installed: **mobile Performance 61–62, Accessibility 100, Best Practices 100, SEO 100; desktop Performance 91, CLS 0.11.** Mobile misses the PRD target of 85.
- Last change: `src/components/LensBill.tsx` now has the moving lens in its own `Lens` component, so the bill with `layoutId` no longer re-renders every 3 s, and the bill image has `fetchPriority="high"`. It builds, but its effect was **not measured**, and it has not been checked by eye in the browser.
- Remaining ideas: lazy-load ResultsScreen (preload it when the page is idle, so the sample still works offline); fix the desktop layout shift caused by the font swap in the Home grid.

## Not started
- 4 README.md, 5 DEPLOY.md, 9 MOBILE-PLAN.md (and the safe-area/fallback audit), 10 PRIVACY.md.
- 11: update CLAUDE.md rule 1, PRD §5, §6.4 (new codes, 3 MB), §9.1, §11, §12; add ALLOWED_ORIGINS, RATE_LIMIT_PER_MINUTE, VITE_API_BASE_URL, TRUST_PROXY, PORT and HOST to `.env.example`; record decisions in `docs/decisions.md`.
- 12: new tests for the core (valid, malformed, quota, timeout), CORS, the limiter and the three adapters. The existing tests were updated for the move; two client expectations changed to UNREACHABLE.
- 14: PRD §15 review.

## Known issues
- One time only, a scripted click on "Scan another bill" did not leave Results. A real click worked, and the same scripted click worked later. It could not be reproduced. Recheck on a phone.
- `@vercel/node` logs `TS2688 vite/client` while building. The build still succeeds.
- The research facts for DEPLOY and MOBILE-PLAN are in the approved plan: `C:\Users\LENOVO\.claude\plans\moonlit-purring-valley-of-de0629e1-16d8-45ab-8e05-97088b2a5821.md`.

## Exact next step
Open the Home page at 360 px and check the lens still moves and stops correctly. Then run Lighthouse mobile once on `npx vite preview`, decide on the lazy ResultsScreen, and continue with item 4 (README).
