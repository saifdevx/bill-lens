import { handleAnalyze } from "../../server/analyze.ts";
import { readSettings } from "../../server/settings.ts";

declare const Netlify: { env: { get(name: string): string | undefined } };

export default (req: Request, context?: { ip?: string }): Promise<Response> =>
  handleAnalyze(req, {
    settings: readSettings((name) => Netlify.env.get(name)),
    visitor: context?.ip,
  });

/**
 * Netlify's own limit counts across all its servers, which ours cannot. It is looser, because it
 * also counts preflights, and because its answer has no CORS headers for an app wrapper to read.
 */
export const config = {
  path: "/api/analyze",
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
