import { statusLabel } from "./status";
import type { Receipt, VersionRecord } from "./types";

export function receiptMarkdown(receipt: Receipt): string {
  const lines = [
    `# Depsnote receipt`,
    ``,
    `- Package: \`${receipt.name}\``,
    `- Version: \`${receipt.version}\``,
    `- Ecosystem: ${receipt.system}`,
    `- Status: ${statusLabel(receipt.status)}`,
    `- Mode: ${receipt.mode}`,
    `- Noted at: ${receipt.createdAt}`,
    ...(receipt.attestedBy ? [`- Written by: ${receipt.attestedBy}`] : []),
    `- Request: ${receipt.requestUrl}`,
    `- Licenses: ${receipt.licenses.join(", ") || "none listed"}`,
    `- Deprecated: ${receipt.isDeprecated ? "yes" : "no"}`,
    `- Advisories: ${receipt.advisoryKeys.length}`,
    ``,
  ];
  if (receipt.deprecatedReason) {
    lines.push(`Deprecated reason: ${receipt.deprecatedReason}`, ``);
  }
  if (receipt.advisories.length > 0) {
    lines.push(`## Advisories`, ``);
    for (const advisory of receipt.advisories) {
      const score = advisory.cvss3Score == null ? "unscored" : advisory.cvss3Score.toFixed(1);
      lines.push(`- ${advisory.id}: ${advisory.title} (${advisory.severity}, ${score}) ${advisory.url}`);
    }
    lines.push(``);
  }
  lines.push(`## Proof`, ``, "```json", JSON.stringify(receipt.attestation, null, 2), "```", ``);
  return lines.join("\n");
}

export function projectMarkdown(system: string, rows: { name: string; version: string | null; record: VersionRecord | null; error: string | null }[]): string {
  const lines = [
    `# Depsnote project check`,
    ``,
    `Ecosystem: ${system}`,
    `Checked at: ${new Date().toISOString()}`,
    ``,
    `| Package | Version | Status | Advisories |`,
    `| --- | --- | --- | --- |`,
  ];
  for (const row of rows) {
    const status = row.record ? statusLabel(row.record.status) : row.error || "error";
    const count = row.record ? String(row.record.advisoryKeys.length) : "";
    lines.push(`| \`${row.name}\` | \`${row.version ?? ""}\` | ${status} | ${count} |`);
  }
  lines.push(``);
  return lines.join("\n");
}
