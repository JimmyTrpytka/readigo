// jen latinka + latin-ext (čeština) – menší offline balíček
import "@fontsource/andika/latin-400.css";
import "@fontsource/andika/latin-ext-400.css";
import "@fontsource/andika/latin-700.css";
import "@fontsource/andika/latin-ext-700.css";
import "@fontsource/fredoka/latin-400.css";
import "@fontsource/fredoka/latin-ext-400.css";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/fredoka/latin-ext-600.css";
import "@fontsource/fredoka/latin-700.css";
import "@fontsource/fredoka/latin-ext-700.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import "./styles/global.css";
import "./styles/screens.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Service worker (offline). V dev režimu se neregistruje.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  void import("virtual:pwa-register").then(({ registerSW }) => registerSW({ immediate: true }));
}
