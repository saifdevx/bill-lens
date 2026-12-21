import { handleAnalyze } from "../server/analyze.ts";
import { readSettings } from "../server/settings.ts";

declare const process: { env: Record<string, string | undefined> };

/** Vercel Function (Node.js runtime). Time limit and cancelling are set in vercel.json. */
export default {
  fetch: (req: Request): Promise<Response> =>
    handleAnalyze(req, {
      settings: readSettings((name) => process.env[name]),
      // Vercel overwrites this header, so visitors cannot fake it
      visitor: req.headers.get("x-real-ip") ?? undefined,
    }),
};
