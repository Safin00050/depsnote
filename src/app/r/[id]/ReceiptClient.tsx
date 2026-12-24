"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Headline } from "@/components/Headline";
import { PrimusSeal } from "@/components/PrimusSeal";
import { StatusStamp } from "@/components/StatusStamp";
import { currentWho } from "@/lib/who";
import { formatScore } from "@/lib/severity";
import type { Receipt, RecheckDiff, VerifyResult } from "@/lib/types";
import { RecordOnChain } from "./RecordOnChain";

export function ReceiptClient({ id }: { id: string }) {
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [verify, setVerify] = useState<VerifyResult | null>(null);
  const [error, setError] = useState("");
  const [diff, setDiff] = useState<RecheckDiff | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/receipts/${encodeURIComponent(id)}`)
      .then(async (response) => {
        const data = (await response.json()) as { receipt?: Receipt; error?: string };
        if (!data.receipt) {
          setError(data.error || "Receipt not found.");
          return;
        }
        setReceipt(data.receipt);
        const checked = await fetch("/api/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            attestation: data.receipt.attestation,
            expected: {
              name: data.receipt.name,
              version: data.receipt.version,
              advisoryCount: data.receipt.advisoryKeys.length,
            },
          }),
        });
        setVerify((await checked.json()) as VerifyResult);
      })
      .catch(() => setError("Could not open that receipt."));
  }, [id]);

  async function recheck() {
    if (!receipt) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/recheck", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: receipt.id, attestedBy: currentWho() }),
      });
      const data = (await response.json()) as { diff?: RecheckDiff; receipt?: Receipt; error?: string };
      if (!response.ok || !data.diff || !data.receipt) {
        setError(data.error || "Re-check failed.");
        return;
      }
      setDiff(data.diff);
    } catch {
      setError("Re-check failed.");
    } finally {
      setBusy(false);
    }
  }

  if (error && !receipt) {
    return (
      <section className="hero">
        <Headline>No note here.</Headline>
        <p className="error">{error}</p>
        <Link href="/">Back home</Link>
      </section>
    );
  }

  if (!receipt) return <p>Opening the receipt…</p>;

  return (
    <>
      <section className="hero">
        <p className="kicker">Receipt</p>
        <Headline>A note you can hand to someone else.</Headline>
      </section>

      <article className="receipt">
        <StatusStamp status={receipt.status} />
        <h1 className="mono">
          {receipt.name}@{receipt.version}
        </h1>
        <p className="muted">{receipt.mode === "demo" ? "Demo receipt. Not signed by Primus." : "Live Primus proof."}</p>
        {verify ? (
          <PrimusSeal
            state={receipt.mode === "demo" ? (verify.ok ? "demo" : "fail") : verify.ok ? "ok" : "fail"}
            signer={verify.recoveredSigner}
            timestamp={verify.timestamp ?? receipt.attestation.timestamp}
          />
        ) : (
          <PrimusSeal state="pending" />
        )}
        <dl>
          <dt>Noted</dt>
          <dd>{new Date(receipt.createdAt).toLocaleString("en-GB")}</dd>
          {receipt.attestedBy ? (
            <>
              <dt>Written by</dt>
              <dd>{receipt.attestedBy}</dd>
            </>
          ) : null}
          <dt>Request</dt>
          <dd>{receipt.requestUrl}</dd>
          <dt>Licenses</dt>
          <dd>{receipt.licenses.join(", ") || "none listed"}</dd>
          <dt>Deprecated</dt>
          <dd>{receipt.isDeprecated ? "yes" : "no"}</dd>
          <dt>Advisories</dt>
          <dd>{receipt.advisoryKeys.length}</dd>
          <dt>Signature</dt>
          <dd>
            {verify
              ? verify.checks.find((check) => check.id === "signature")?.detail
              : "Checking…"}
          </dd>
        </dl>
      </article>

      {receipt.advisories.length > 0 ? (
        <section>
          <h2>Advisories on the note</h2>
          {receipt.advisories.map((advisory) => (
            <article key={advisory.id} className="advisory">
              <strong>{advisory.title}</strong>
              <p className="muted">
                {advisory.id} · {advisory.severity} · {formatScore(advisory.cvss3Score)}
              </p>
              <a href={advisory.url} target="_blank" rel="noreferrer">
                Open advisory
              </a>
            </article>
          ))}
        </section>
      ) : null}

      <div className="row" style={{ margin: "18px 0" }}>
        <a className="btn" href={`/api/receipts/${encodeURIComponent(receipt.id)}?format=proof`}>
          Download proof
        </a>
        <a className="btn ghost" href={`/api/receipts/${encodeURIComponent(receipt.id)}?format=md`}>
          Export Markdown
        </a>
        <button className="btn ghost" type="button" onClick={recheck} disabled={busy}>
          {busy ? "Re-checking…" : "Re-check this version"}
        </button>
        <Link className="btn ghost" href="/verify">
          Verify a proof
        </Link>
      </div>

      {error ? <p className="error">{error}</p> : null}

      {diff ? (
        <section className="notebook">
          <h2>{diff.summary}</h2>
          <ol className="timeline">
            <li>
              Earlier note, {new Date(diff.previousAt).toLocaleDateString("en-GB")}
            </li>
            <li>
              Later note, {new Date(diff.currentAt).toLocaleDateString("en-GB")}
            </li>
          </ol>
          {diff.added.length > 0 ? <p>New: {diff.added.join(", ")}</p> : null}
          {diff.removed.length > 0 ? <p>Gone: {diff.removed.join(", ")}</p> : null}
          <p>
            <Link href={`/r/${encodeURIComponent(diff.currentId)}`}>Open the later receipt</Link>
          </p>
        </section>
      ) : null}

      <RecordOnChain receipt={receipt} />
    </>
  );
}
