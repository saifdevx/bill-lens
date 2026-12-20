const str = (description: string) => ({ type: "string", description });
const nullableStr = (description: string) => ({ type: ["string", "null"], description });
const nullableNum = (description: string) => ({ type: ["number", "null"], description });
const oneOf = (values: string[]) => ({ type: "string", enum: values });

const object = (properties: Record<string, unknown>) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
const list = (items: unknown) => ({ type: "array", items });

const lang2 = object({ en: { type: "string" }, ur: { type: "string" } });

/**
 * JSON Schema for Gemini's structured output. It mirrors src/lib/billSchema.ts (a test compares them).
 * Gemini writes keys in this order, so the facts come before the text that talks about them.
 */
export const RESPONSE_SCHEMA = object({
  isBill: { type: "boolean" },
  billType: oneOf(["electricity", "gas", "water", "other"]),
  provider: nullableStr("Electricity company, for example IESCO. Never a person."),
  currency: str("ISO code, PKR for Pakistan"),
  billingMonth: nullableStr("For example Nov 2026"),
  dueDate: nullableStr("As printed"),
  unitsConsumed: nullableNum("Units billed this month"),
  totalPayable: nullableNum("Payable within the due date"),
  payableAfterDueDate: nullableNum("Full amount payable after the due date"),
  charges: list(
    object({
      label: str("As printed, without any personal data"),
      amount: { type: "number" },
      category: oneOf(["energy", "fixed", "tax", "adjustment", "arrears", "other"]),
      explanation: lang2,
    }),
  ),
  history: list(
    object({
      month: str("For example Nov 2025"),
      units: nullableNum("Units that month"),
      amount: nullableNum("Bill amount that month"),
    }),
  ),
  unreadableFields: list({ type: "string" }),
  confidence: oneOf(["high", "medium", "low"]),
  summary: lang2,
  flags: list(
    object({
      severity: oneOf(["info", "warning", "alert"]),
      title: lang2,
      detail: lang2,
      action: lang2,
    }),
  ),
  tips: list(lang2),
});
