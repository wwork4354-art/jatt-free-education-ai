import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary.tsx";
import { enforceAntiClickjacking } from "./utils/security.ts";
import "./index.css";

interface DeferredPwaWindow extends Window {
  __deferredPwaPrompt?: Event | null;
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    (window as DeferredPwaWindow).__deferredPwaPrompt = e;
    window.dispatchEvent(new Event("pwa-prompt-captured"));
  });
}

const isFrameSafe = enforceAntiClickjacking();

if (isFrameSafe) {
  registerSW({ immediate: true });
}

createRoot(document.getElementById("root")!).render(
  isFrameSafe ? (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  ) : (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-2xl border border-rose-200 bg-rose-50 p-6 space-y-3 text-center">
        <h1 className="text-lg font-bold text-[#0f2942]">
          Security Notice — Untrusted Frame Blocked
        </h1>
        <p className="text-sm text-slate-700 leading-relaxed">
          For your safety, Free Educational Complex AI cannot run inside an
          unverified third-party website frame. Please open the official app
          directly.
        </p>
      </div>
    </div>
  )
);
