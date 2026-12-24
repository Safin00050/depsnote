"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Headline } from "@/components/Headline";
import { LookupForm } from "@/components/LookupForm";
import { currentWho } from "@/lib/who";
import { StatusStamp } from "@/components/StatusStamp";
import { formatScore } from "@/lib/severity";
import type { Receipt, VersionRecord } from "@/lib/types";

export function CheckClient({
  system,
  name,
  version,
}: {
  system: string;
  name: string;
  version: string;
}) {
  const router = useRouter();
  const [record, setRecord] = useState<VersionRecord | null>(null);
  const [error, setError] = useState("");
  const [loadedKey, setLoadedKey] = useState("");
  const [attesting, setAttesting] = useState(false);
  const lookupKey = `${system}|${name}|${version}`;
  const loading = loadedKey !== lookupKey;

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ system, name, version });
    fetch(`/api/lookup?${params.toString()}`)
      .then(async (response) => {
        const data = (await response.json()) as { record?: VersionRecord; error?: string };
        if (cancelled) return;
        if (!data.record) {
          setRecord(null);
          setError(data.error || "Lookup failed.");
        } else {
          setError("");
          setRecord(data.record);
        }
        setLoadedKey(`${system}|${name}|${version}`);
      })
      .catch(() => {
        if (!cancelled) {
          setRecord(null);
          setError("Could not reach the lookup service.");
          setLoadedKey(`${system}|${name}|${version}`);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [system, name, version]);

  async function attest() {
    setAttesting(true);
    setError("");
    try {
      const response = await fetch("/api/attest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ system, name, version, attestedBy: currentWho() }),
      });
      const data = (await response.json()) as { receipt?: Receipt; error?: string };
      if (!response.ok || !data.receipt) {
        setError(data.error || "Could not write the receipt.");
        return;
      }
      router.push(`/r/${encodeURIComponent(data.receipt.id)}`);
    } catch {
      setError("The attest request failed.");
    } finally {
      setAttesting(false);
    }
  }

  return (
    <>
      <section className="hero">
        <p className="kicker">Lookup</p>
        <Headline>What this version looks like now.</Headline>
      </section>
      <section className="notebook">
        <LookupForm initialSystem={system} initialName={name} initialVersion={version} />
      </section>

      {loading ? <p>Reading api.deps.dev…</p> : null}
      {!loading && error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}

      {!loading && record ? (
        <section className="notebook">
          <div className="result-head">
            <div>
              <StatusStamp status={record.status} />
              <h2 className="mono">
                {record.name}@{record.version}
              </h2>
              <p className="muted">
                {record.system} · {record.licenses.join(", ") || "no license listed"}
                {record.publishedAt ? ` · published ${record.publishedAt.slice(0, 10)}` : ""}
              </p>
            </div>
            <button className="btn" type="button" onClick={attest} disabled={attesting}>
              {attesting ? "Writing receipt…" : "Attest this version"}
            </button>
          </div>
          {record.isDeprecated ? (
            <p className="banner">{record.deprecatedReason || "This version is marked deprecated."}</p>
          ) : null}
          <p className="mono muted">{record.requestUrl}</p>
          {record.advisories.length === 0 ? (
            <p>No advisories on this version.</p>
          ) : (
            record.advisories.map((advisory) => (
              <article key={advisory.id} className="advisory">
                <strong>{advisory.title}</strong>
                <p className="muted">
                  {advisory.id}
                  {advisory.aliases.length ? ` · ${advisory.aliases.join(", ")}` : ""}
                  {` · ${advisory.severity} · ${formatScore(advisory.cvss3Score)}`}
                </p>
                <a href={advisory.url} target="_blank" rel="noreferrer">
                  Open advisory
                </a>
              </article>
            ))
          )}
        </section>
      ) : null}

      <p>
        <Link href="/">Back to look up</Link>
      </p>
    </>
  );
}
