# Deploy Bill Lens

You do every step here yourself. Pick **one** host. Netlify is the main one. Button names on the websites may change slightly.

## 1. Before you push

```powershell
npm install
npm run build
npm test
git status
```

The build and tests must pass, and `.env` must **not** appear in `git status`.

Try a real bill once with `netlify dev`. It opens the app at `http://localhost:8888`.

## 2. Push to GitHub

```powershell
git add .
git commit -m "Checkpoint 2B: tests and submission files"
git push origin main
```

The repository must be **public** for judges, and for the "See the code on GitHub" link in the app's footer.

## 3a. Netlify

1. Go to [app.netlify.com](https://app.netlify.com) → **Add new project** → **Import an existing project** → GitHub → `bill-lens`.
2. The build settings come from `netlify.toml`: command `npm run build`, folder `dist`. Leave them.
3. Before the first deploy, add the environment variables:

   | Name | Value |
   |---|---|
   | `GEMINI_API_KEY` | your key. Mark it as a secret |
   | `GEMINI_MODEL` | the model name from your `.env`. Do **not** mark it as a secret: the name is also in `.env.example`, so Netlify's secret scan could stop the build |

4. Deploy. After changing a variable later, deploy again.

Good to know: the function may use 50 ms of processor time (waiting for Gemini doesn't count) and must start answering within 40 seconds. Bill Lens stops waiting for Gemini after 35 seconds and shows a clear message.

## 3b. Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import `bill-lens`. The settings come from `vercel.json`.
2. Add the same two environment variables, then deploy.

Good to know:
- The free Hobby plan is for **personal, non-commercial** use.
- Requests are limited to 4.5 MB. That is why the app accepts PDFs up to 3 MB.
- The build log may show `TS2688 … vite/client`. In our test the build still succeeded.
- This route was tested with Vercel's build tool on a laptop, not with a live deploy.

## 3c. Your own server or Cloud Run (later)

This runs the backend only. The website (`dist/`) can live on any static host.

```powershell
docker build -t bill-lens .
```
```powershell
docker run -p 8080:8080 --env-file .env bill-lens
```

Without Docker: `npm run server`. Check it with `http://localhost:8080/healthz` (8787 without Docker). The Docker image has not been built yet, because Docker was not available during development.

Then build the website with `VITE_API_BASE_URL` set to the backend's address, and set `ALLOWED_ORIGINS` on the backend to the website's address.

## 4. All environment variables

| Name | Where | Needed? | Meaning |
|---|---|---|---|
| `GEMINI_API_KEY` | server | yes | **Secret.** Never in a `VITE_` variable |
| `GEMINI_MODEL` | server | yes | Gemini model name |
| `ALLOWED_ORIGINS` | server | no | Other addresses that may use your backend, separated by commas. Empty: only your own website. For a Capacitor app: `https://localhost,capacitor://localhost`. A TWA needs nothing |
| `RATE_LIMIT_PER_MINUTE` | server | no | Bills per visitor per minute. Default 10. `0` turns it off |
| `VITE_API_BASE_URL` | build | no | Backend address, if it is not the same website. Public. Build again after changing it |
| `PORT`, `HOST` | Node server | no | Default `8787` and `127.0.0.1`. Docker sets `8080` and `0.0.0.0` |
| `TRUST_PROXY` | Node server | no | Set to `true` only behind a proxy that adds the visitor's address as the **last** entry of `X-Forwarded-For`. Otherwise all visitors share one limit, or can fake their address |

## 5. Test the live link

First, a check that uses no Gemini quota (put in your address):

```powershell
curl.exe -i -X POST https://YOUR-SITE/api/analyze
```

| Answer | Meaning |
|---|---|
| `400` and `BAD_INPUT` | Good. The backend runs and has its variables |
| `500` and `CONFIG` | A variable is missing. Add it and deploy again |
| `404`, `405` or a web page | The function was not deployed. Read the deploy log |

Then, on your phone using mobile data:

1. Tap **Try with a sample bill**. Check every card, both languages, and Listen.
2. Scan a real bill, with the name, address and reference number covered.
3. Turn on flight mode and try again. You should see "You're offline".
4. Open the link in a private window, to see what judges see.

If a real bill shows "Something went wrong on our side", open the function log on your host. It names the problem, and never shows the bill or the key.

## 6. Protecting your free quota

What is built in: only your own website may call the backend from a browser, uploads have a size limit, and each visitor gets 10 bills a minute.

**The per-visitor limit is best effort.** It counts in memory:

- Netlify and Vercel run several copies of the function. Each has its own count, and a new copy starts at zero.
- Many people on one mobile network or Wi-Fi can share an address, so they share a limit.
- Someone with many addresses gets around it. A script can also pretend to be a browser on your site.

So there is a second layer on each host:

- **Netlify:** the function also has Netlify's own limit, 30 requests a minute per address. It is set in `netlify/edge-functions/analyze.ts` and works on all plans.
- **Vercel:** you can add one rate-limit rule for free, under Firewall. Use the path `/api/analyze`.

The real ceiling is your Gemini quota. On the free tier, the worst case is that Bill Lens shows "That's all for today" until the quota resets at midnight Pacific time (midday or 1 pm in Pakistan). If you turn on billing, set a budget alert first. If the key ever leaks, delete it in Google AI Studio and create a new one.

Google allows only its **paid** Gemini tier for apps offered to people in the EU's economic area, the UK or Switzerland.

## 7. Buildathon submission checklist

- [ ] Live link opens in a private window, and the sample bill works
- [ ] A real bill works on your phone
- [ ] GitHub repository is public and shows no `.env`
- [ ] `LIVE_LINK_HERE` in `README.md` replaced, and `docs/screenshot.png` added
- [ ] Video recorded and its link opens without signing in
- [ ] Form submitted

**Project name:** Bill Lens

**One line:** Your electricity bill, crystal clear, in English and Urdu.

**Description to paste:**

> Pakistani electricity bills are full of abbreviations like FPA, QTA and GST, printed in technical English. Many people pay without knowing why the total went up.
>
> Bill Lens fixes that with one photo. Google Gemini reads the bill, and the app explains every charge in simple English or Urdu. It shows where the money went, compares this month with the past year, points out things worth checking, and reads the summary aloud.
>
> Gemini does the multimodal reading, returns structured JSON, and writes both languages in one streamed answer. The app then checks that answer in code: sentences with amounts that are not on the bill are removed, and numbers that look like personal details are hidden. There are no accounts, and Bill Lens does not store bills. A built-in sample bill lets anyone try it at once.

**Links:** live site · `https://github.com/saifdevx/bill-lens` · video

### 60-second demo video

Record on a phone in portrait, with sound on. Cover all personal details on the bill.

| Time | Show | Say |
|---|---|---|
| 0–8 s | A paper bill, close up | "This is my electricity bill. FPA, QTA, GST. What am I paying for?" |
| 8–18 s | Home → **Scan my bill** → take the photo | "Bill Lens reads it with Google Gemini." |
| 18–24 s | The scanning screen. Cut the wait | "One photo. No sign-up." |
| 24–34 s | Total, then the donut chart | "Now I can see where my money went." |
| 34–42 s | Trend chart and a red flag | "It shows that I used more than usual, and what to check." |
| 42–52 s | Switch to **اردو**, tap **Listen** | "And my parents can read it, or hear it, in Urdu." |
| 52–60 s | Home screen with the live link | "Bill Lens. Apna bill, saaf saaf." |

Check first that your phone has an Urdu voice. If not, play Listen in English. A real bill takes around 20 seconds to read, so cut the wait, or use the sample bill (3 seconds) and say that it is a sample.

### Screenshots

- Take one each of Home, the total card, the donut chart, a red flag, and the results in Urdu.
- Use the sample bill, so no real bill appears in public.
- On a laptop: open DevTools, switch on the phone view at 360 × 740, and use **Capture screenshot** in its menu.
- For the README, put an English and an Urdu screenshot side by side.
