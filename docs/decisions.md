# Decisions

Non-obvious choices, newest checkpoint first.

## Checkpoint 1A

**Left out on purpose.** Scan and upload buttons, Listen, sound toggle and the "Listen out loud" chip belong to later checkpoints, so they are absent rather than dead. "Powered by Gemini" and the privacy line about real bills return in 1B, when they become true. The footer GitHub link needs the repo URL. The sample button is Home's primary action until 1B.

**Home illustration is a working magnifier.** `LensBill` shows `sample-bill.svg` twice: once as the page, once enlarged inside the lens and moved the opposite way. Lens stops are coordinates on that SVG, so moving its lines means updating `STOPS`.

**Screen change keeps the bill opaque.** Home fades each block itself, not the whole screen. If the wrapper faded, the bill's `layoutId` move to Analyzing would be invisible.

**Analyzing shows three of the five messages for the sample.** Five in 3 seconds cannot be read. 1B should loop all five at 1.8 s and add the "taking longer" line.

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
