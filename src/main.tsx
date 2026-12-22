import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { AnimatedBackground } from "./components/AnimatedBackground";
import { LanguageProvider } from "./i18n/LanguageContext";
import { startPwa } from "./lib/pwa";
import "./index.css";

const root = document.getElementById("root");
if (!root) throw new Error("#root is missing from index.html");

createRoot(root).render(
  <StrictMode>
    {/* Outside the provider, so it stays still while the language fades over */}
    <AnimatedBackground />
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </StrictMode>,
);

startPwa();
