import { useCallback, useRef, useState } from "react";
import { loadSampleAnalysis, sampleImageUrl } from "../sample";
import type { BillAnalysis } from "../types";
import { analyzeBill } from "./analyzeBill";
import { BillError, type BillErrorCode } from "./billError";
import { isAcceptable, isPdf } from "./compressImage";

type Screen =
  | { name: "home" }
  | { name: "analyzing"; imageUrl: string | null; isSample: boolean }
  | { name: "results"; bill: BillAnalysis; isSample: boolean }
  | { name: "error"; code: BillErrorCode; file: File };

const SAMPLE_MS = 3000;

/** Which screen is showing, and the one job (if any) that is running */
export function useBillFlow() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const job = useRef<AbortController>(null);

  const startJob = useCallback(() => {
    job.current?.abort();
    job.current = new AbortController();
    return job.current.signal;
  }, []);

  const goHome = useCallback(() => {
    job.current?.abort();
    setScreen({ name: "home" });
  }, []);

  /** Never touches the network */
  const startSample = useCallback(() => {
    const signal = startJob();
    setScreen({ name: "analyzing", imageUrl: sampleImageUrl, isSample: true });
    setTimeout(() => {
      if (!signal.aborted) setScreen({ name: "results", bill: loadSampleAnalysis(), isSample: true });
    }, SAMPLE_MS);
  }, [startJob]);

  const startFile = useCallback(
    async (file: File) => {
      const signal = startJob();
      if (!isAcceptable(file)) {
        setScreen({ name: "error", code: "BAD_FILE", file });
        return;
      }
      const imageUrl = isPdf(file) ? null : URL.createObjectURL(file);
      setScreen({ name: "analyzing", imageUrl, isSample: false });
      try {
        const bill = await analyzeBill(file, signal);
        if (!signal.aborted) setScreen({ name: "results", bill, isSample: false });
      } catch (error) {
        if (signal.aborted) return;
        const code = error instanceof BillError ? error.code : "SERVER";
        setScreen({ name: "error", code, file });
      } finally {
        if (imageUrl) URL.revokeObjectURL(imageUrl);
      }
    },
    [startJob],
  );

  return { screen, goHome, startSample, startFile };
}
