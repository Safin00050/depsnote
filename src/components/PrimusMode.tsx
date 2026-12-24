"use client";

import { createContext, useContext, useEffect, useState } from "react";

type PrimusMode = "live" | "demo";

const PrimusModeContext = createContext<PrimusMode>("demo");

export function PrimusMode({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<PrimusMode>("demo");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/status")
      .then((response) => response.json())
      .then((data: { mode?: string }) => {
        if (!cancelled && data.mode === "live") setMode("live");
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  return <PrimusModeContext.Provider value={mode}>{children}</PrimusModeContext.Provider>;
}

export function usePrimusMode(): PrimusMode {
  return useContext(PrimusModeContext);
}
