"use client";

import { PADO_ADDRESS } from "@/lib/mode";
import { PrimusTick } from "./PrimusTick";
import { usePrimusMode } from "./PrimusMode";

export function PrimusLiveBadge({ place }: { place: "nav" | "hero" }) {
  const mode = usePrimusMode();
  const live = mode === "live";
  const label = live ? "Live on Primus zkTLS" : "Demo mode";

  return (
    <span className={`primus-badge ${live ? "live" : "demo"} ${place}`}>
      <button
        type="button"
        className="primus-badge-btn"
        aria-label={
          live
            ? `${label}. Proofs signed by the Primus attestor ${PADO_ADDRESS}.`
            : "Demo mode. Receipts on this server are not signed by Primus."
        }
      >
        <PrimusTick tone={live ? "live" : "demo"} size={place === "hero" ? 28 : 20} />
        <span className="primus-badge-label">{label}</span>
        {live ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/brand/primus.png" alt="" width={place === "hero" ? 18 : 16} height={place === "hero" ? 18 : 16} />
        ) : null}
      </button>
      <span className="primus-card" role="tooltip">
        {live ? (
          <>
            <strong>Primus zkTLS</strong>
            <span>Proofs signed by the Primus attestor</span>
            <span className="primus-card-k">Attestor signer</span>
            <span className="mono primus-card-addr">{PADO_ADDRESS}</span>
            <a href="https://primuslabs.xyz" target="_blank" rel="noreferrer">
              primuslabs.xyz
            </a>
          </>
        ) : (
          <>
            <strong>Demo mode</strong>
            <span>This server is not signing with Primus. Receipts here are sample notes, not attestor proofs.</span>
            <a href="https://primuslabs.xyz" target="_blank" rel="noreferrer">
              primuslabs.xyz
            </a>
          </>
        )}
      </span>
    </span>
  );
}
