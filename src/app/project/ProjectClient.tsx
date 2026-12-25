"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Headline } from "@/components/Headline";
import { StatusStamp } from "@/components/StatusStamp";
import { currentWho } from "@/lib/who";
import type { Receipt, VersionRecord } from "@/lib/types";

type Row = {
  name: string;
  spec: string;
  group: string;
  version: string | null;
  record: VersionRecord | null;
  error: string | null;
};

const SAMPLE = `{
  "name": "old-app",
  "dependencies": {
    "lodash": "4.17.20",
    "ms": "2.1.3",
    "@babel/core": "7.24.0"
  }
}`;

export function ProjectClient() {
  const [text, setText] = useState(SAMPLE);
  const [kind, setKind] = useState("package");
  const [rows, setRows] = useState<Row[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [receipts, setReceipts] = useState<Receipt[]>([]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNote("");
    setReceipts([]);
    try {
      const response = await fetch("/api/project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, kind }),
      });
      const data = (await response.json()) as {
        rows?: Row[];
        error?: string;
        truncated?: boolean;
        total?: number;
      };
      if (!response.ok || !data.rows) {
        setError(data.error || "Project check failed.");
        return;
      }
      setRows(data.rows);
      if (data.truncated) setNote(`Checked the first 40 of ${data.total} packages.`);
    } catch {
      setError("Could not check that file.");
    } finally {
      setBusy(false);
    }
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    const next = await file.text();
    setText(next);
    setKind(file.name.endsWith(".txt") ? "requirements" : "package");
  }

  async function attestSelected() {
    const items = rows
      .filter((row) => selected[row.name] && row.record)
      .map((row) => ({
        system: row.record!.system,
        name: row.record!.name,
        version: row.record!.version,
      }));
    if (items.length === 0) {
      setError("Select at least one row that resolved.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/attest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, attestedBy: currentWho() }),
      });
      const data = (await response.json()) as { receipts?: Receipt[]; error?: string };
      if (!response.ok || !data.receipts) {
        setError(data.error || "Could not attest those rows.");
        return;
      }
      setReceipts(data.receipts);
    } catch {
      setError("Attest request failed.");
    } finally {
      setBusy(false);
    }
  }

  function exportMarkdown() {
    const lines = ["# Depsnote project check", ""];
    for (const row of rows) {
      lines.push(`- ${row.name}@${row.version ?? "?"} ${row.record?.status ?? row.error ?? ""}`);
    }
    const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "depsnote-project.md";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <section className="hero">
        <p className="kicker">Project</p>
        <Headline>Check the file you actually ship.</Headline>
        <p className="lede">Paste a package.json or a requirements.txt. Ranges resolve to a concrete version when they can.</p>
      </section>
      <form className="notebook" onSubmit={onSubmit}>
        <div className="row">
          <label>
            File type
            <select value={kind} onChange={(event) => setKind(event.target.value)}>
              <option value="package">package.json</option>
              <option value="requirements">requirements.txt</option>
            </select>
          </label>
          <label className="btn ghost">
            Upload file
            <input type="file" accept=".json,.txt,application/json,text/plain" hidden onChange={(event) => onFile(event.target.files?.[0])} />
          </label>
        </div>
        <label>
          Contents
          <textarea value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        <button className="btn" type="submit" disabled={busy} style={{ marginTop: 12 }}>
          {busy ? "Checking…" : "Check dependencies"}
        </button>
      </form>
      {error ? <p className="error">{error}</p> : null}
      {note ? <p className="banner">{note}</p> : null}
      {rows.length > 0 ? (
        <section>
          <div className="row">
            <button className="btn" type="button" onClick={attestSelected} disabled={busy}>
              Attest selected
            </button>
            <button className="btn ghost" type="button" onClick={exportMarkdown}>
              Export Markdown
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Pick</th>
                  <th>Package</th>
                  <th>Version</th>
                  <th>Status</th>
                  <th>Advisories</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={`${row.group}-${row.name}`}>
                    <td>
                      <input
                        type="checkbox"
                        checked={Boolean(selected[row.name])}
                        disabled={!row.record}
                        onChange={(event) =>
                          setSelected((current) => ({ ...current, [row.name]: event.target.checked }))
                        }
                        aria-label={`Select ${row.name}`}
                      />
                    </td>
                    <td className="mono">{row.name}</td>
                    <td className="mono">
                      {row.version ?? "n/a"}
                      {row.record?.resolvedFrom ? <div className="muted">from {row.record.resolvedFrom}</div> : null}
                    </td>
                    <td>{row.record ? <StatusStamp status={row.record.status} /> : row.error}</td>
                    <td>{row.record ? row.record.advisoryKeys.length : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
      {receipts.length > 0 ? (
        <section className="notebook">
          <h2>Receipts</h2>
          {receipts.map((receipt) => (
            <p key={receipt.id}>
              <Link href={`/r/${encodeURIComponent(receipt.id)}`}>
                {receipt.name}@{receipt.version}
              </Link>
            </p>
          ))}
        </section>
      ) : null}
    </>
  );
}
