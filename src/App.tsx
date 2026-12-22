import { AnimatePresence, MotionConfig } from "motion/react";
import { useEffect } from "react";
import { TopBar } from "./components/TopBar";
import { UpdateToast } from "./components/UpdateToast";
import { listenForTaps, startHum, stopHum } from "./lib/sound";
import { useBillFlow } from "./lib/useBillFlow";
import { AnalyzingScreen } from "./screens/AnalyzingScreen";
import { ErrorScreen } from "./screens/ErrorScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { ResultsScreen } from "./screens/ResultsScreen";

const scrollToTop = () => window.scrollTo({ top: 0, behavior: "instant" });

export function App() {
  const flow = useBillFlow();
  const isAnalyzing = flow.screen.name === "analyzing";

  useEffect(listenForTaps, []);
  useEffect(() => {
    if (!isAnalyzing) return;
    startHum();
    return stopHum;
  }, [isAnalyzing]);

  return (
    <MotionConfig reducedMotion="user">
      <TopBar />
      <AnimatePresence mode="wait" initial={false} onExitComplete={scrollToTop}>
        <CurrentScreen key={flow.screen.name} {...flow} />
      </AnimatePresence>
      <UpdateToast />
    </MotionConfig>
  );
}

function CurrentScreen({ screen, goHome, startSample, startFile }: ReturnType<typeof useBillFlow>) {
  switch (screen.name) {
    case "home":
      return <HomeScreen hasBill={screen.hasBill} onPick={startFile} onTrySample={startSample} />;
    case "analyzing":
      return (
        <AnalyzingScreen
          imageUrl={screen.imageUrl}
          isSample={screen.isSample}
          onTrySample={startSample}
          onCancel={goHome}
        />
      );
    case "results":
      return (
        <ResultsScreen
          bill={screen.bill}
          isSample={screen.isSample}
          onTrySample={startSample}
          onHome={goHome}
        />
      );
    case "error":
      return (
        <ErrorScreen
          code={screen.code}
          onRetry={() => startFile(screen.file)}
          onPick={startFile}
          onTrySample={startSample}
          onHome={goHome}
        />
      );
  }
}
