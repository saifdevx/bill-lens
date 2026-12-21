# Decisions

Non-obvious choices, newest checkpoint first.

## Checkpoint 2B

**One backend, three adapters.** `server/` never reads the environment and uses only web standards. We tested what the docs left open: Netlify bundles a module outside its functions folder, and Vercel's builder rewrites the `.ts` imports. `server/node.mjs` is plain JavaScript, because typed Node code would need the `@types/node` package.

**The function's path moved out of `netlify.toml`.** Netlify reads a rate limit only from the function's own `config`.

**PDF limit is 3 MB, not 4.** Vercel refuses requests over 4.5 MB, and base64 makes a file a third bigger. One limit for every host keeps the error text true everywhere. The server still accepts 4 MB.

**Rate limit counts in memory.** A shared count needs a database. DEPLOY.md lists the gaps and the host's own limits. The default is 10 a minute, because many Pakistani mobile users can share one address.

**"Unreachable" is its own error.** It covers a refused connection, a gateway error without our error code, and a web page where JSON should be, which is what a static host returns when no backend runs. A blocked CORS request looks the same to a browser, so the server log is where to check that.

**Timeouts are not retried automatically.** That would mean a second long wait. The first wait is 90 s, because sending a photo on a slow connection counts towards it.

**The privacy note says Google may use the bill.** The free Gemini tier allows it, so "we don't keep a copy" alone would mislead.

**Fonts load without blocking the page.** Fallback faces in `index.css` are sized to match, so text does not jump. The numbers come from measuring the same text in both fonts. They cover Latin letters only: Arial also has Urdu letters, and without that limit it replaced Nastaliq.

**The magnifier rests after two rounds** (WCAG 2.2.2), and it is a separate component so that Motion does not measure the page on every move. This took Lighthouse's blocking time from 1,130 ms to between 0 and 880 ms across runs.

**Results are not lazy-loaded.** It would save a few kB, but the sample bill would then need the network once more.

**Known gap: Android's back button** leaves the app. It is listed in MOBILE-PLAN.md to fix before wrapping.

## Checkpoint 2A

**Mute does not silence Listen.** Mute is for sounds the app makes by itself. Tapping Listen is a request to hear something.

**No Urdu voice: offer, don't switch.** The PRD read English automatically. Someone who chose Urdu may not follow it, so the app asks first. The message sits under the button, not in a toast that disappears.

**Pause is stop plus "repeat this sentence".** Android ignores or cancels on `speechSynthesis.pause()`. Reading sentence by sentence makes pausing work everywhere and avoids Chrome cutting off long speech.

**Amounts are reworded for the voice only.** "Rs 18,954" is spoken as "18954 rupees". The screen text is unchanged.

**Sounds.**
- The hum is 196 Hz plus a fifth, because small phone speakers cannot play a deeper one. Its wobble matches the scan line.
- One listener on the page gives every button its tap, so new buttons need no wiring.
- Chime and alert queue, so they never overlap.

**Language flip.** Motion treats the direction change as elements moving, so the language pill, the Home bill and the charge rows slid across the screen. `layoutDependency` limits those moves to real ones, and the pill is now plain CSS.

**Press feedback is one CSS rule**, not Motion on each button. It covers every button and runs without JavaScript.

**Cheap-phone speed.** Removed the card backdrop blur, and the filter shadow that was redrawn on each step of the total's count-up. The bill's corners no longer animate, only its position and scale.

**React is a separate build file.** The single bundle passed Vite's 500 kB warning. React rarely changes, so browsers can keep it cached.

## Checkpoint 1B

**Gemini request.** Field names come from the live docs, not the PRD's older ones. Sources: [structured output](https://ai.google.dev/gemini-api/docs/generate-content/structured-output), [thinking](https://ai.google.dev/gemini-api/docs/generate-content/thinking), [media resolution](https://ai.google.dev/gemini-api/docs/media-resolution), [Helium notes](https://ai.google.dev/gemini-api/docs/whats-new-gemini-helium), [Netlify limits](https://docs.netlify.com/build/edge-functions/limits/).

**The upload is base64 text, not JSON.** Parsing and rewriting a 4 MB PDF as JSON took about 40 ms of Netlify's 50 ms CPU limit. The function now copies the bytes into Gemini's request. It refuses data containing `"` or `\`, the only characters that could break out of the JSON string.

**Trust checks run in code, not only in the prompt** (PRD §9.7). They cannot recognise a person's name or address in text; only the prompt and the lack of a field for them guard against that. They also check numbers in text, not whether a charge itself was read correctly. The sum check (§9.5) covers that in part.

**A rejected tip or flag disappears silently.** Better a missing tip than an invented amount.

**Retries.** Broken answers, server errors and lost connections get one automatic retry. Rate limits and cancelled requests get none.

**Photos are redrawn before upload.** This shrinks them and removes hidden data such as the location.

**Scan is hidden on laptops**, where browsers ignore the camera option and would only open a file window.

**Netlify CLI is not a project dependency.** It is large and only needed on the owner's machine.

**Local test note.** `netlify dev` gives the function only the variables in `.env`, not those set in the terminal.

## Checkpoint 1A

**Left out on purpose.** Scan and upload buttons, Listen, sound toggle and the "Listen out loud" chip belong to later checkpoints, so they are absent rather than dead. "Powered by Gemini" and the privacy line about real bills return in 1B, when they become true. The footer GitHub link needs the repo URL. (1B restored scan, upload and those two lines.)

**Home illustration is a working magnifier.** `LensBill` shows `sample-bill.svg` twice: once as the page, once enlarged inside the lens and moved the opposite way. Lens stops are coordinates on that SVG, so moving its lines means updating `STOPS`.

**Screen change keeps the bill opaque.** Home fades each block itself, not the whole screen. If the wrapper faded, the bill's `layoutId` move to Analyzing would be invisible.

**Analyzing shows three of the five messages for the sample.** Five in 3 seconds cannot be read. Real bills loop all five.

**Donut sweep uses rotating clipped halves.** `stroke-dashoffset` repaints each frame and breaks the transform/opacity-only rule. The plain SVG replaces the clipped copies when the sweep ends.

**Usage checks.**
- The billing month never counts towards its own average, whether or not the printed history includes it.
- The trend needs two readable months to draw and three to compute an average.
- Coral wins over emerald when the current month is the unusual one.
- Check flags replace AI flags on the same topic. AI flags have no topic field, so it is read from the English title. The sample includes a duplicate usage flag to exercise this.

**Charge labels stay in English in Urdu mode.** They must match the paper bill. The explanation is in Urdu.

**Charts mirror in Urdu.** The newest month is on the left, following reading direction.

**Sample rates are fictional** and lower than real tariffs, to reach the PRD's total of Rs 18,000 to 20,000. The results footnote says so.

**Text-safe colours.** The bright accents fail WCAG AA as small text, so text uses the `-ink` shades (PRD §8.1).

**Pakistan flag is an SVG.** Windows renders the emoji as the letters "PK".
