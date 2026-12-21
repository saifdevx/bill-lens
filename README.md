<div align="center">
  <img src="public/favicon.svg" width="88" alt="Bill Lens logo: an eye with a lightning bolt" />
  <h1>Bill Lens · بل لینس</h1>
  <p><strong>Your electricity bill, crystal clear.</strong><br /><em>Apna bill, saaf saaf.</em></p>
  <p><a href="LIVE_LINK_HERE">Live demo</a> · No sign-up · Try it with the built-in sample bill</p>
  <!-- Replace LIVE_LINK_HERE, then add docs/screenshot.png and remove these comment marks:
  <img src="docs/screenshot.png" width="720" alt="Bill Lens showing an explained electricity bill" />
  -->
</div>

## The problem

A Pakistani electricity bill is one crowded page of abbreviations: FPA, QTA, GST, ED, arrears. The total can jump from one month to the next, and the reason is somewhere in that page, in technical English. Many people pay without knowing what they paid for, or whether something was worth questioning.

## What it does

Take a photo of the bill, or upload a photo or PDF. Bill Lens explains it in English or Urdu.

- 🧾 **Every charge explained** in one or two plain sentences
- 🍩 **Where your money went:** electricity, taxes, adjustments, fixed charges, arrears
- 📈 **12-month usage trend**, with unusual months marked
- 🚩 **Things worth checking,** such as a usage jump, arrears, a detection charge, or lines that don't add up, each with a practical next step
- 💡 **Saving tips** based on this bill
- 🔊 **Read aloud** in English, and in Urdu where the device has an Urdu voice
- 🌐 **English and Urdu throughout,** with a right-to-left layout and Nastaliq type
- ✨ **A sample bill** that works with no API key and no network call

## How Gemini is used

1. **Multimodal reading.** The photo or PDF goes straight to Gemini. There is no separate OCR step.
2. **Structured output.** A JSON Schema fixes the shape of the answer, and the app validates it again with zod.
3. **Bilingual explanation.** One answer holds both languages, so switching is instant.
4. **Streaming.** The answer streams through the server, so a long answer does not hit the host's time limit.

**The AI is not trusted blindly.** Code in [`src/lib/trust.ts`](src/lib/trust.ts) checks the text of every answer. It masks numbers that look like a CNIC, phone, reference or meter number, and it drops or replaces sentences that mention an amount not found on the bill. Averages, unusual months and the "does it add up?" check are plain arithmetic, not AI.

## Architecture

```mermaid
flowchart LR
  A["Browser<br/>React app<br/>shrinks the photo, removes its metadata"] -->|"POST /api/analyze"| B
  subgraph B["Backend: one shared core in server/"]
    C["Netlify Edge Function"]
    D["Vercel Function"]
    E["Node server / Docker"]
  end
  B -->|"photo + JSON Schema"| G["Gemini API"]
  G -->|"streamed JSON"| B
  B -->|"streamed text"| A
  A --> H["zod validation, trust checks,<br/>usage and sum checks"]
```

Only one of the three hosts is needed. The core uses standard `Request`, `Response` and `fetch`, so each host needs only a few lines of its own. There is no database.

**Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Motion, zod, Gemini API. Charts are hand-made SVG, sounds are generated with Web Audio, and the voice is the browser's own.

## Run it locally

You need Node 22.18 or newer.

```bash
git clone https://github.com/saifdevx/bill-lens.git
cd bill-lens
npm install
npm run dev
```

That is enough for the sample bill. To read real bills, get a free key from [Google AI Studio](https://aistudio.google.com), then:

```bash
cp .env.example .env        # put your key in .env
npm install -g netlify-cli
netlify dev
```

| Command | What it does |
|---|---|
| `npm test` | Tests for the backend, the adapters, the client and the trust checks |
| `npm run mock` | Runs the app with a fake Gemini, to see every error message without using quota |
| `npm run build` | Type check and production build |

[DEPLOY.md](DEPLOY.md) covers Netlify, Vercel and Docker.

## Privacy

- Bill Lens has no accounts and no database. It does not store bills or results.
- Bills are sent to Google Gemini to be read. **On Gemini's free tier, Google may use them to improve its products, and people may review them.** The app asks you to cover your name, address and reference number first.
- The app never asks Gemini for personal details, and masks numbers that look like them.

The full text is in [PRIVACY.md](PRIVACY.md).

## Limits

Bill Lens can misread a bill. Check important amounts with your electricity company. It reads electricity bills only for now.

## Roadmap

- Ask questions about your own bill
- Draft a complaint letter
- Appliance cost estimator and bill history
- Gas and water bills
- Android app ([plan](MOBILE-PLAN.md))

---

Built for DevFest 2026 Buildathon · GDG Cloud Islamabad 🇵🇰 by Saif Rasheed
