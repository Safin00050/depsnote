"use client";

import { FormEvent, useState } from "react";
import { Headline } from "@/components/Headline";
import { PrimusSeal } from "@/components/PrimusSeal";
import type { VerifyResult } from "@/lib/types";

export function VerifyClient() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const parsed = JSON.parse(text) as unknown;
      const response = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = (await response.json()) as VerifyResult & { error?: string };
      if (!response.ok) {
        setError(data.error || "Verify failed.");
        return;
      }
      setResult(data);
    } catch {
      setError("That is not valid JSON.");
    } finally {
      setBusy(false);
    }
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    setText(await file.text());
  }

  return (
    <>
      <section className="hero">
        <p className="kicker">Verify</p>
        <Headline>Paste the proof. Read the checks.</Headline>
        <p className="lede">
          A live proof has to recover the Primus attestor, come from api.deps.dev, and carry the package fields.
        </p>
      </section>
      <form className="notebook" onSubmit={onSubmit}>
        <label>
          Proof JSON
          <textarea value={text} onChange={(event) => setText(event.target.value)} required />
        </label>
        <div className="row" style={{ marginTop: 12 }}>
          <label className="btn ghost">
            Upload file
            <input
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(event) => onFile(event.target.files?.[0])}
            />
          </label>
          <button className="btn" type="submit" disabled={busy}>
            {busy ? "Checking…" : "Verify proof"}
          </button>
        </div>
      </form>
      {error ? <p className="error">{error}</p> : null}
      {result ? (
        <section className="notebook">
          <PrimusSeal
            state={
              result.mode === "live" && result.ok
                ? "ok"
                : result.mode === "demo" && result.ok
                  ? "demo"
                  : "fail"
            }
            signer={result.recoveredSigner}
            timestamp={result.timestamp}
          />
          <p className="muted">
            {result.mode === "demo"
              ? "Demo receipt. Field checks can pass, but Primus did not sign it."
              : result.mode === "live"
                ? "Live proof."
                : "Could not read this as a proof."}
          </p>
          <ul className="checks">
            {result.checks.map((check) => (
              <li key={check.id}>
                <span>{check.ok ? "✓" : "×"}</span>
                <span>
                  <strong>{check.label}.</strong> {check.detail}
                </span>
              </li>
            ))}
          </ul>
          {result.requestUrl ? <p className="mono">{result.requestUrl}</p> : null}
        </section>
      ) : null}
    </>
  );
}
