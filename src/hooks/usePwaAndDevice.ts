import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface DeferredPwaWindow extends Window {
  __deferredPwaPrompt?: BeforeInstallPromptEvent | null;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(() =>
      typeof window !== "undefined"
        ? ((window as DeferredPwaWindow).__deferredPwaPrompt ?? null)
        : null
    );
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkStandalone = () =>
      (typeof window.matchMedia === "function" &&
        window.matchMedia("(display-mode: standalone)").matches) ||
      (window.navigator as unknown as { standalone?: boolean })?.standalone ===
        true;

    setIsInstalled(checkStandalone());

    const userAgent = (window.navigator?.userAgent ?? "").toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));

    const existing = (window as DeferredPwaWindow).__deferredPwaPrompt;
    if (existing) {
      setDeferredPrompt(existing);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const evt = e as BeforeInstallPromptEvent;
      (window as DeferredPwaWindow).__deferredPwaPrompt = evt;
      setDeferredPrompt(evt);
    };

    const handleCaptured = () => {
      const captured = (window as DeferredPwaWindow).__deferredPwaPrompt;
      if (captured) setDeferredPrompt(captured);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      (window as DeferredPwaWindow).__deferredPwaPrompt = null;
    };

    const mediaQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(display-mode: standalone)")
        : null;
    const handleDisplayChange = () => setIsInstalled(checkStandalone());

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("pwa-prompt-captured", handleCaptured);
    window.addEventListener("appinstalled", handleAppInstalled);
    mediaQuery?.addEventListener?.("change", handleDisplayChange);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("pwa-prompt-captured", handleCaptured);
      window.removeEventListener("appinstalled", handleAppInstalled);
      mediaQuery?.removeEventListener?.("change", handleDisplayChange);
    };
  }, []);

  const install = async () => {
    if (typeof window === "undefined") return false;
    const promptEvt =
      deferredPrompt ?? (window as DeferredPwaWindow).__deferredPwaPrompt;
    if (!promptEvt) return false;
    try {
      await promptEvt.prompt();
      const { outcome } = await promptEvt.userChoice;
      (window as DeferredPwaWindow).__deferredPwaPrompt = null;
      setDeferredPrompt(null);
      if (outcome === "accepted") {
        setIsInstalled(true);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}

export function useLiteRamMode() {
  const nav =
    typeof navigator !== "undefined"
      ? (navigator as unknown as { deviceMemory?: number })
      : null;
  const deviceMemoryGb = nav?.deviceMemory ?? null;
  const isLowRamDevice =
    typeof deviceMemoryGb === "number" && deviceMemoryGb <= 3;

  return {
    deviceMemoryGb,
    isLowRamDevice,
  };
}
