"use client";

import { PADO_ADDRESS } from "@/lib/mode";
import { PrimusTick } from "./PrimusTick";

export type SealState = "ok" | "fail" | "demo" | "pending";

function proofTime(value: number | null | undefined): string {
  if (!value) return "";
  const ms = value < 1_000_000_000_000 ? value * 1000 : value;
  return new Date(ms).toLocaleString("en-GB");
}

export function PrimusSeal({
  state,
  signer,
  timestamp,
}: {
  state: SealState;
  signer?: string | null;
  timestamp?: number | null;
}) {
  if (state === "pending") {
    return <p className="muted">Checking the Primus signature…</p>;
  }

  const tone = state === "ok" ? "live" : state === "fail" ? "fail" : "demo";
  const title =
    state === "ok" ? "Verified by Primus" : state === "fail" ? "Verification failed" : "Demo note";
  const when = proofTime(timestamp);
  const address = state === "ok" ? signer || PADO_ADDRESS : signer;

  return (
    <div className={`primus-seal ${state}`} role="status">
      <PrimusTick tone={tone} size={72} />
      <div>
        <p className="primus-seal-title">{title}</p>
        {state === "ok" ? (
          <>
            <p className="primus-seal-line">Proofs signed by the Primus attestor</p>
            <p className="mono primus-seal-addr">{address}</p>
            {when ? <p className="primus-seal-line">Signed {when}</p> : null}
          </>
        ) : null}
        {state === "fail" ? (
          <>
            <p className="primus-seal-line">The signature or the disclosed fields did not check out.</p>
            {address ? <p className="mono primus-seal-addr">Recovered signer {address}</p> : null}
            {when ? <p className="primus-seal-line">Timestamp {when}</p> : null}
          </>
        ) : null}
        {state === "demo" ? (
          <p className="primus-seal-line">This note was not signed by the Primus attestor.</p>
        ) : null}
      </div>
    </div>
  );
}
