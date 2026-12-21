import { useCallback, useRef, useState } from "react";
import { loadSampleAnalysis, sampleImageUrl } from "../sample";
import type { BillAnalysis } from "../types";
import { analyzeBill } from "./analyzeBill";
import { BillError, type BillErrorCode } from "./billError";
import { fileProblem, isPdf } from "./compressImage";
import { buzz } from "./haptics";
import { playSuccess } from "./sound";

type Screen =
  /** `hasBill`: the bill travels back from the Analyzing screen instead of fading in */
  | { name: "home"; hasBill: boolean }
  | { name: "analyzing"; imageUrl: string | null; isSample: boolean }
  | { name: "results"; bill: BillAnalysis; isSample: boolean }
  | { name: "error"; code: BillErrorCode; file: File };

const SAMPLE_MS = 3000;

/** Which screen is showing, and the one job (if any) that is running */
export function useBillFlow() {
  const [screen, setScreen] = useState<Screen>({ name: "home", hasBill: false });
  const job = useRef<AbortController>(null);

  const startJob = useCallback(() => {
    job.current?.abort();
    job.current = new AbortController();
    return job.current.signal;
  }, []);

  const goHome = useCallback(() => {
    job.current?.abort();
    setScreen((now) => ({ name: "home", hasBill: now.name === "analyzing" }));
  }, []);

  const showResults = useCallback((bill: BillAnalysis, isSample: boolean) => {
    setScreen({ name: "results", bill, isSample });
    playSuccess();
    buzz();
  }, []);

  /** Never touches the network */
  const startSample = useCallback(() => {
    const signal = startJob();
    setScreen({ name: "analyzing", imageUrl: sampleImageUrl, isSample: true });
    setTimeout(() => {
      if (!signal.aborted) showResults(loadSampleAnalysis(), true);
    }, SAMPLE_MS);
  }, [startJob, showResults]);

  const startFile = useCallback(
    async (file: File) => {
      const signal = startJob();
      const problem = fileProblem(file);
      if (problem) {
        setScreen({ name: "error", code: problem, file });
        return;
      }
      const imageUrl = isPdf(file) ? null : URL.createObjectURL(file);
      setScreen({ name: "analyzing", imageUrl, isSample: false });
      try {
        const bill = await analyzeBill(file, signal);
        if (!signal.aborted) showResults(bill, false);
      } catch (error) {
        if (signal.aborted) return;
        const code = error instanceof BillError ? error.code : "SERVER";
        setScreen({ name: "error", code, file });
      } finally {
        if (imageUrl) URL.revokeObjectURL(imageUrl);
      }
    },
    [startJob, showResults],
  );

  return { screen, goHome, startSample, startFile };
}
