import { fill, strings, type StringKey } from "../i18n/strings";
import type { BillAnalysis, Flag, Lang } from "../types";
import { categoryTotals } from "./categories";
import { formatMoney, formatNumber, localizeDate } from "./format";

/**
 * Draws a summary image of a result, entirely in the browser. It shows only amounts, units,
 * the month and app text: never the provider, a name, an address or a reference number.
 */
const W = 1080;
const H = 1350;
const PAD = 88;
const DEEP = "#01411C";
const AMBER = "#FFC233";
const EMERALD = "#00B37E";
const MINT = "#D4F2E2";

const LATIN = '"Plus Jakarta Sans", "Jakarta Fallback", system-ui, sans-serif';
const URDU = '"Noto Nastaliq Urdu", "Plus Jakarta Sans", system-ui, sans-serif';
const NUMBERS = 'Sora, "Sora Fallback", system-ui, sans-serif';

export interface CardInput {
  bill: BillAnalysis;
  flags: Flag[];
  isSample: boolean;
  lang: Lang;
}

export async function makeShareCard({ bill, flags, isSample, lang }: CardInput): Promise<File> {
  const t = (key: StringKey, vars?: Record<string, string>) => fill(strings[key][lang], vars);
  const ur = lang === "ur";
  // Unlike the app, Urdu is not drawn 1.15x larger: at these sizes Nastaliq is large already
  const textFont = (weight: number, size: number) => `${weight} ${size}px ${ur ? URDU : LATIN}`;
  const lineHeight = (size: number) => size * (ur ? 1.75 : 1.3);

  await fontsReady(ur);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  ctx.direction = ur ? "rtl" : "ltr";
  ctx.textAlign = "start";
  ctx.textBaseline = "alphabetic";
  /** Where lines start: the right edge in Urdu */
  const x0 = ur ? W - PAD : PAD;

  drawBackground(ctx);

  // Brand row
  const logoX = ur ? W - PAD - 84 : PAD;
  drawLogo(ctx, logoX, 92, 84);
  ctx.fillStyle = "#fff";
  ctx.font = ur ? textFont(700, 50) : `700 52px ${NUMBERS}`;
  ctx.fillText(t("app.name"), ur ? logoX - 24 : logoX + 108, 150);

  // Label chip
  let y = 270;
  const chip = t(isSample ? "results.sample" : "share.label");
  ctx.font = textFont(700, 34);
  const chipW = ctx.measureText(chip).width + 48;
  const chipH = ur ? 84 : 64;
  ctx.fillStyle = AMBER;
  roundRect(ctx, ur ? W - PAD - chipW : PAD, y - chipH + 14, chipW, chipH, chipH / 2);
  ctx.fillStyle = DEEP;
  ctx.fillText(chip, ur ? W - PAD - 24 : PAD + 24, y - (ur ? 6 : 2));

  // Total
  y += ur ? 100 : 96;
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = textFont(500, 40);
  ctx.fillText(t("results.total"), x0, y);
  if (bill.totalPayable !== null) {
    y += 150;
    ctx.save();
    ctx.direction = "ltr";
    ctx.textAlign = ur ? "right" : "left";
    ctx.fillStyle = "#fff";
    ctx.font = `700 ${fitSize(ctx, formatMoney(bill.totalPayable, bill.currency), 150, W - 2 * PAD)}px ${NUMBERS}`;
    ctx.fillText(formatMoney(bill.totalPayable, bill.currency), x0, y);
    ctx.restore();
  }

  // Units and month
  const meta = [
    bill.unitsConsumed !== null ? t("results.units", { units: formatNumber(bill.unitsConsumed) }) : null,
    bill.billingMonth !== null ? localizeDate(bill.billingMonth, lang) : null,
  ].filter((part) => part !== null);
  if (meta.length > 0) {
    y += ur ? 88 : 80;
    ctx.fillStyle = AMBER;
    ctx.font = textFont(600, 40);
    ctx.fillText(meta.join("  ·  "), x0, y);
  }

  // Dashed tear line, like the bill's stub
  y += 64;
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 12]);
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(W - PAD, y);
  ctx.stroke();
  ctx.restore();

  // Headline: the biggest part of the bill, computed from the charges
  const biggest = categoryTotals(bill.charges)
    .filter((row) => row.percent !== null)
    .reduce<ReturnType<typeof categoryTotals>[number] | null>((a, b) => (a === null || b.amount > a.amount ? b : a), null);
  if (biggest !== null && biggest.percent !== null) {
    y += (ur ? 70 : lineHeight(50)) + 10;
    ctx.fillStyle = MINT;
    ctx.font = textFont(700, 50);
    const headline = t("share.biggest", {
      category: t(`category.${biggest.id}`),
      // An isolate keeps "68%" in that order at the end of an Urdu line
      percent: `\u2066${biggest.percent}%\u2069`,
    });
    y = drawLines(ctx, wrap(ctx, headline, W - 2 * PAD, 2), x0, y, lineHeight(50));
  }

  // The most serious flag, or else the first saving tip
  const top = flags[0];
  const highlight = top
    ? { label: t("flags.title"), text: top.title[lang] }
    : bill.tips[0]
      ? { label: t("tips.title"), text: bill.tips[0][lang] }
      : null;
  // Footer first, so the highlight box knows how much room is left above it
  const footerY = H - PAD - (ur ? 84 : 62);
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.font = textFont(500, 34);
  ctx.fillText(t("share.footer"), x0, footerY);
  ctx.save();
  ctx.direction = "ltr";
  ctx.textAlign = ur ? "right" : "left";
  ctx.fillStyle = EMERALD;
  ctx.font = `700 38px ${NUMBERS}`;
  ctx.fillText(window.location.host, x0, H - PAD + 4);
  ctx.restore();

  if (highlight !== null) {
    const boxTop = y + 56;
    const room = footerY - lineHeight(34) - 24 - boxTop;
    const fixed = 40 + lineHeight(32) + 32;
    const maxLines = Math.min(3, Math.floor((room - fixed) / lineHeight(44)));
    ctx.font = textFont(600, 44);
    const lines = maxLines > 0 ? wrap(ctx, highlight.text, W - 2 * PAD - 96, maxLines) : [];
    if (lines.length > 0) {
      const boxH = fixed + lines.length * lineHeight(44);
      ctx.fillStyle = "rgba(255,255,255,0.09)";
      roundRect(ctx, PAD, boxTop, W - 2 * PAD, boxH, 36);
      ctx.fillStyle = top?.severity === "alert" ? "#FF9E92" : AMBER;
      ctx.font = textFont(700, 32);
      const inner = ur ? W - PAD - 48 : PAD + 48;
      const labelY = boxTop + 40 + lineHeight(32) * 0.7;
      ctx.fillText(highlight.label, inner, labelY);
      ctx.fillStyle = "#fff";
      ctx.font = textFont(600, 44);
      drawLines(ctx, lines, inner, labelY + lineHeight(44) * (ur ? 1.05 : 0.95), lineHeight(44));
    }
  }

  // JPEG: the gradients make a PNG near 1 MB, too heavy to send on mobile data
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
  if (!blob) throw new Error("The image could not be made");
  return new File([blob], "bill-lens-summary.jpg", { type: "image/jpeg" });
}

/** Waits for the web fonts the card uses, but never long: offline, system fonts stand in. */
async function fontsReady(ur: boolean) {
  const loads = [
    document.fonts.load(`700 52px Sora`, "Rs 0123456789"),
    document.fonts.load(`600 44px "Plus Jakarta Sans"`, "Bill Lens"),
    ...(ur ? [document.fonts.load(`700 44px "Noto Nastaliq Urdu"`, "بل لینس اردو")] : []),
  ];
  await Promise.race([Promise.allSettled(loads), new Promise((resolve) => setTimeout(resolve, 2500))]);
}

function drawBackground(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = DEEP;
  ctx.fillRect(0, 0, W, H);
  const glow = (x: number, y: number, r: number, color: string) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  glow(W * 0.95, 80, 620, "rgba(0,179,126,0.35)");
  glow(0, H * 0.75, 640, "rgba(59,164,255,0.18)");
  glow(W, H, 560, "rgba(124,92,255,0.2)");
}

/** The logo from Logo.tsx, drawn on a 40-unit grid */
function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 40, size / 40);
  ctx.fillStyle = MINT;
  ctx.fill(new Path2D("M2 20C7 10 13 5.5 20 5.5S33 10 38 20C33 30 27 34.5 20 34.5S7 30 2 20Z"));
  ctx.fillStyle = EMERALD;
  ctx.beginPath();
  ctx.arc(20, 20, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = AMBER;
  ctx.fill(new Path2D("M21.8 11.5 14.5 21.5h4.7l-1 7 7.3-10h-4.7z"));
  ctx.restore();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/** Shrinks a large amount until it fits the width */
function fitSize(ctx: CanvasRenderingContext2D, text: string, size: number, width: number): number {
  ctx.font = `700 ${size}px ${NUMBERS}`;
  const measured = ctx.measureText(text).width;
  return measured > width ? Math.floor((size * width) / measured) : size;
}

/** Breaks text at spaces into at most `max` lines; the last one ends with "…" if cut */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  if (lines.length <= max) return lines;
  const kept = lines.slice(0, max);
  let last = kept[max - 1] ?? "";
  while (last.includes(" ") && ctx.measureText(`${last}…`).width > width) last = last.slice(0, last.lastIndexOf(" "));
  kept[max - 1] = `${last}…`;
  return kept;
}

function drawLines(ctx: CanvasRenderingContext2D, lines: string[], x: number, y: number, step: number): number {
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * step));
  return y + (lines.length - 1) * step;
}
