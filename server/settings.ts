export interface Settings {
  apiKey: string;
  model: string;
  /** Lower case, without a slash at the end */
  allowedOrigins: string[];
  /** 0 turns the limit off */
  requestsPerMinute: number;
}

const DEFAULT_PER_MINUTE = 10;

/**
 * Reads the settings through a function, because every host keeps environment variables in a
 * different place. Only the adapters know where.
 */
export function readSettings(get: (name: string) => string | undefined): Settings {
  const text = (name: string) => get(name)?.trim() ?? "";
  const limit = text("RATE_LIMIT_PER_MINUTE");
  return {
    apiKey: text("GEMINI_API_KEY"),
    model: text("GEMINI_MODEL").replace(/^models\//, ""),
    allowedOrigins: text("ALLOWED_ORIGINS")
      .split(",")
      .map((origin) => origin.trim().replace(/\/+$/, "").toLowerCase())
      .filter((origin) => origin !== ""),
    requestsPerMinute: /^\d+$/.test(limit) ? Number(limit) : DEFAULT_PER_MINUTE,
  };
}
