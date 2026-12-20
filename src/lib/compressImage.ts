import { BillError } from "./billError";

const MAX_SIDE = 1600;
const TARGET_BYTES = 1_200_000;
const QUALITIES = [0.82, 0.7, 0.58];
const MAX_PDF_BYTES = 4 * 1024 * 1024;

export interface Upload {
  mimeType: "image/jpeg" | "application/pdf";
  /** base64, without a data: prefix */
  data: string;
}

export const isPdf = (file: File): boolean =>
  file.type === "application/pdf" || /\.pdf$/i.test(file.name);

/** Cheap checks that need no decoding, so a wrong file is reported at once */
export const isAcceptable = (file: File): boolean =>
  file.size > 0 && (isPdf(file) ? file.size <= MAX_PDF_BYTES : file.type.startsWith("image/"));

export const fitWithin = (width: number, height: number, max = MAX_SIDE) => {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
};

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",", 2)[1] ?? "");
    reader.onerror = () => reject(new BillError("BAD_FILE"));
    reader.readAsDataURL(blob);
  });
}

/**
 * Redraws the photo smaller, as a JPEG. This also drops the photo's metadata,
 * including where it was taken.
 */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const { width, height } = fitWithin(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new BillError("BAD_FILE");
  // Transparent areas would turn black in a JPEG
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  let smallest: Blob | null = null;
  for (const quality of QUALITIES) {
    smallest = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (smallest && smallest.size <= TARGET_BYTES) break;
  }
  if (!smallest) throw new BillError("BAD_FILE");
  return smallest;
}

export async function prepareUpload(file: File): Promise<Upload> {
  if (!isAcceptable(file)) throw new BillError("BAD_FILE");
  if (isPdf(file)) return { mimeType: "application/pdf", data: await toBase64(file) };
  // Decoding fails for damaged files and for formats this browser cannot open
  const jpeg = await shrink(file).catch(() => {
    throw new BillError("BAD_FILE");
  });
  return { mimeType: "image/jpeg", data: await toBase64(jpeg) };
}
