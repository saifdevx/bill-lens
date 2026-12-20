import { z } from "zod";
import type { BillAnalysis } from "../types";

const lang2 = z.object({ en: z.string(), ur: z.string() });

/** A field the AI could not read may arrive as null or be missing. Both become null. */
const text = z.string().nullish().transform((v) => v ?? null);
const amount = z.number().nullish().transform((v) => v ?? null);

export const billSchema = z.object({
  isBill: z.boolean(),
  billType: z.enum(["electricity", "gas", "water", "other"]),
  provider: text,
  currency: z.string().default("PKR"),
  billingMonth: text,
  dueDate: text,
  unitsConsumed: amount,
  totalPayable: amount,
  payableAfterDueDate: amount,
  charges: z
    .array(
      z.object({
        label: z.string(),
        amount: z.number(),
        category: z.enum(["energy", "fixed", "tax", "adjustment", "arrears", "other"]),
        explanation: lang2,
      }),
    )
    .default([]),
  history: z.array(z.object({ month: z.string(), units: amount, amount })).default([]),
  flags: z
    .array(
      z.object({
        severity: z.enum(["info", "warning", "alert"]),
        title: lang2,
        detail: lang2,
        action: lang2,
      }),
    )
    .default([]),
  summary: lang2,
  tips: z.array(lang2).default([]),
  confidence: z.enum(["high", "medium", "low"]),
  unreadableFields: z.array(z.string()).default([]),
}) satisfies z.ZodType<BillAnalysis, unknown>;
