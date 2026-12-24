import { createReceipt } from "@/lib/attest";
import { allow, clientKey } from "@/lib/limit";
import { loadReceipt } from "@/lib/receipts";
import { diffReceipts } from "@/lib/recheck";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request: Request) {
  if (!allow(`recheck:${clientKey(request)}`, 20, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many re-checks. Wait a few minutes." }, { status: 429 });
  }

  let body: { id?: string; attestedBy?: string };
  try {
    body = (await request.json()) as { id?: string };
  } catch {
    return Response.json({ error: "Send the receipt id." }, { status: 400 });
  }
  const id = body.id?.trim() ?? "";
  const previous = loadReceipt(id);
  if (!previous) {
    return Response.json({ error: "That receipt is not on file." }, { status: 404 });
  }

  if (previous.id === "lodash-41720-march") {
    const current = loadReceipt("lodash-41720");
    if (current) {
      return Response.json({ previous, receipt: current, diff: diffReceipts(previous, current) });
    }
  }

  const who = typeof body.attestedBy === "string" ? body.attestedBy.trim().slice(0, 80) : "";
  const created = await createReceipt(previous.system, previous.name, previous.version, previous.id, who || undefined);
  if (!created.ok) {
    return Response.json({ error: created.error }, { status: created.status });
  }
  return Response.json({
    previous,
    receipt: created.receipt,
    diff: diffReceipts(previous, created.receipt),
  });
}
