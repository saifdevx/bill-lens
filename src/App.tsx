import { AnimatePresence, MotionConfig } from "motion/react";
import { useCallback, useState } from "react";
import { AnimatedBackground } from "./components/AnimatedBackground";
import { TopBar } from "./components/TopBar";
import { loadSampleAnalysis, sampleImageUrl } from "./sample";
import { AnalyzingScreen } from "./screens/AnalyzingScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { ResultsScreen } from "./screens/ResultsScreen";
import type { BillAnalysis } from "./types";

type Screen =
  | { name: "home" }
  | { name: "analyzing" }
  | { name: "results"; bill: BillAnalysis; isSample: boolean };

const scrollToTop = () => window.scrollTo({ top: 0, behavior: "instant" });

export function App() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });

  const goHome = useCallback(() => setScreen({ name: "home" }), []);
  const startSample = useCallback(() => setScreen({ name: "analyzing" }), []);
  const showSample = useCallback(
    () => setScreen({ name: "results", bill: loadSampleAnalysis(), isSample: true }),
    [],
  );

  return (
    <MotionConfig reducedMotion="user">
      <AnimatedBackground />
      <TopBar />
      <AnimatePresence mode="wait" initial={false} onExitComplete={scrollToTop}>
        {screen.name === "home" ? (
          <HomeScreen key="home" onTrySample={startSample} />
        ) : screen.name === "analyzing" ? (
          <AnalyzingScreen
            key="analyzing"
            imageUrl={sampleImageUrl}
            onDone={showSample}
            onCancel={goHome}
          />
        ) : (
          <ResultsScreen
            key="results"
            bill={screen.bill}
            isSample={screen.isSample}
            onHome={goHome}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
