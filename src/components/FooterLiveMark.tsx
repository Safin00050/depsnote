"use client";

import { PrimusTick } from "./PrimusTick";
import { usePrimusMode } from "./PrimusMode";

export function FooterLiveMark() {
  const mode = usePrimusMode();
  const live = mode === "live";
  return (
    <span className={`footer-live ${live ? "live" : "demo"}`} title={live ? "Live on Primus zkTLS" : "Demo mode"}>
      <PrimusTick tone={live ? "live" : "demo"} size={16} />
      <span>{live ? "Live" : "Demo"}</span>
    </span>
  );
}
