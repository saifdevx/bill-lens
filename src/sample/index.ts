import { billSchema } from "../lib/billSchema";
import type { BillAnalysis } from "../types";
import raw from "./sample-analysis.json";
import imageUrl from "./sample-bill.svg?url";

export const sampleImageUrl: string = imageUrl;

/** Parsed with the same schema the AI result will use */
export const loadSampleAnalysis = (): BillAnalysis => billSchema.parse(raw);
