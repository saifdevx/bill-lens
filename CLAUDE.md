# CLAUDE.md: Bill Lens

You are building **Bill Lens**, a bilingual (English/Urdu) AI electricity-bill explainer for Pakistan. It's a solo entry for the DevFest 2026 Buildathon (GDG Cloud Islamabad).

## Source of truth
- **Read `PRD.md` before every task.** Follow it exactly: features, design tokens, motion, schema, structure.
- If a request is unclear or conflicts with the PRD, ask before building.
- If the owner changes a decision, update `PRD.md` in the same task.

## Skills: use them at these stages
| Stage | Skill |
|---|---|
| Designing any screen or component | `frontend-design` (follow the PRD palette and fonts; the PRD's design system is the brand constraint) |
| Any animation or transition | `motion` |
| Writing or refactoring React code | `vercel-react-best-practices` |
| After finishing each step | `webapp-testing`: open the app, click through the flow, take screenshots at 360px and 1280px, read the console |
| Final polish pass | `web-design-guidelines` |
If a skill is not installed, say so once and continue.

## Hard rules
1. **Never put the Gemini API key in frontend code**, a `VITE_*` variable, a commit, a log or a chat message. It exists only on the server. Only a host adapter may read it from the environment: `netlify/edge-functions/analyze.ts` (`Netlify.env.get`), `api/analyze.ts` and `server/node.mjs` (`process.env`). The adapter passes it to the shared core, `server/analyze.ts`, as a parameter. Files in `server/` other than `node.mjs` never read the environment and use only standard `Request`, `Response` and `fetch`.
2. `.env` must be in `.gitignore`. Before any commit, run `git status` and confirm `.env` is not staged.
3. **Never hard-code a Gemini model name from memory.** Use `GEMINI_MODEL` from env. Check the current Gemini API docs for the correct request fields (JSON schema field name, thinking config).
4. **Never invent bill data.** The UI only shows what the AI read or what the deterministic checks compute.
5. **No personal data** (names, addresses, reference numbers, CNIC, meter numbers) is extracted or displayed.
6. **Mobile-first.** Design at 360px first. Touch targets ≥ 48px.
7. **Every user-facing string goes through `src/i18n/strings.ts`** with both `en` and `ur`. No hard-coded English in components.
8. Animate only `transform`/`opacity`. Respect `prefers-reduced-motion`.
9. The sample bill flow must **never** call the API.
10. Use TypeScript strictly. No `any` unless unavoidable and commented.

## Working style
- Start each step in **plan mode**: show the plan (files to create/change), then build.
- Build in small pieces; run `npm run build` after each piece and fix all errors and warnings before moving on.
- At the end of each step: run the app, test it with the `webapp-testing` skill, then give the owner a short summary: what was built, how to test it, anything that needs their action (e.g. adding the API key).
- Don't add libraries beyond the PRD stack without asking. `zod` is approved.
- Keep components small (under ~200 lines). Put shared logic in `src/lib/`.

## Commands
- Dev, UI + edge function: `netlify dev` (needs Netlify CLI and `.env`)
- Dev, UI only (sample bill works): `npm run dev`
- Build: `npm run build`
- Tests: `npm test`
- See every error with a fake Gemini, without quota: `npm run mock`
- Backend alone on plain Node: `npm run server`
- **Never** run git push, create a GitHub repo or deploy to Netlify. The owner does all of that.

## Owner actions (Claude Code cannot do these)
- Create the Gemini API key and put it in `.env` and in Netlify environment variables.
- Everything GitHub and Netlify: creating the repo, pushing, deploying, environment variables.
- Test on a real phone, record the demo video, submit the Buildathon form.
