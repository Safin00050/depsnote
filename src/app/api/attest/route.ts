import { createReceipt, receiptBatch } from "@/lib/attest";
import { lookupVersion } from "@/lib/deps";
import { allow, clientKey } from "@/lib/limit";
import { primusConfigured } from "@/lib/mode";
import { validateLookup } from "@/lib/systems";
import type { SystemId } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 120;

type Body = {
  system?: string;
  name?: string;
  version?: string;
  previousId?: string;
  attestedBy?: string;
  items?: { system?: string; name?: string; version?: string }[];
};

function cleanWho(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const text = value.trim().slice(0, 80);
  return text || undefined;
}

export async function POST(request: Request) {
  if (!allow(`attest:${clientKey(request)}`, primusConfigured() ? 8 : 30, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many attestations from this address. Wait a few minutes." }, { status: 429 });
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ error: "Send JSON with a package and version." }, { status: 400 });
  }

  if (Array.isArray(body.items)) {
    if (body.items.length === 0 || body.items.length > 8) {
      return Response.json({ error: "Attest between 1 and 8 packages at a time." }, { status: 400 });
    }
    const records = [];
    for (const item of body.items) {
      const checked = validateLookup(item.system ?? "npm", item.name ?? "", item.version ?? "");
      if (!checked.ok) {
        return Response.json({ error: checked.error }, { status: 400 });
      }
      const lookup = await lookupVersion(checked.system, checked.name, checked.version);
      if (!lookup.ok) {
        return Response.json({ error: lookup.error }, { status: lookup.status });
      }
      records.push(lookup.record);
    }
    const batch = await receiptBatch(records, cleanWho(body.attestedBy));
    if (!batch.ok) {
      return Response.json({ error: batch.error }, { status: batch.status });
    }
    return Response.json({ receipts: batch.receipts, batch: batch.batch, mode: primusConfigured() ? "live" : "demo" });
  }

  const checked = validateLookup(body.system ?? "npm", body.name ?? "", body.version ?? "");
  if (!checked.ok) {
    return Response.json({ error: checked.error }, { status: 400 });
  }
  const created = await createReceipt(checked.system as SystemId, checked.name, checked.version, body.previousId, cleanWho(body.attestedBy));
  if (!created.ok) {
    return Response.json({ error: created.error }, { status: created.status });
  }
  return Response.json({ receipt: created.receipt, mode: created.receipt.mode });
}
