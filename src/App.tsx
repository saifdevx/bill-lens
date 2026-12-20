import { AnimatePresence, MotionConfig } from "motion/react";
import { AnimatedBackground } from "./components/AnimatedBackground";
import { TopBar } from "./components/TopBar";
import { useBillFlow } from "./lib/useBillFlow";
import { AnalyzingScreen } from "./screens/AnalyzingScreen";
import { ErrorScreen } from "./screens/ErrorScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { ResultsScreen } from "./screens/ResultsScreen";

const scrollToTop = () => window.scrollTo({ top: 0, behavior: "instant" });

export function App() {
  const flow = useBillFlow();
  return (
    <MotionConfig reducedMotion="user">
      <AnimatedBackground />
      <TopBar />
      <AnimatePresence mode="wait" initial={false} onExitComplete={scrollToTop}>
        <CurrentScreen key={flow.screen.name} {...flow} />
      </AnimatePresence>
    </MotionConfig>
  );
}

function CurrentScreen({ screen, goHome, startSample, startFile }: ReturnType<typeof useBillFlow>) {
  switch (screen.name) {
    case "home":
      return <HomeScreen onPick={startFile} onTrySample={startSample} />;
    case "analyzing":
      return (
        <AnalyzingScreen imageUrl={screen.imageUrl} isSample={screen.isSample} onCancel={goHome} />
      );
    case "results":
      return <ResultsScreen bill={screen.bill} isSample={screen.isSample} onHome={goHome} />;
    case "error":
      return (
        <ErrorScreen
          code={screen.code}
          onRetry={() => startFile(screen.file)}
          onTrySample={startSample}
          onHome={goHome}
        />
      );
  }
}
