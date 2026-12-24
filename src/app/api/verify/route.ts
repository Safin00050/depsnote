import { allow, clientKey } from "@/lib/limit";
import { verifyWithSdk } from "@/lib/primus";
import { asAttestation, verifyProof } from "@/lib/verify";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!allow(`verify:${clientKey(request)}`, 60, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many verify attempts. Wait a few minutes." }, { status: 429 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Paste or upload proof JSON." }, { status: 400 });
  }

  const expected = expectedFrom(payload);
  const result = verifyProof(payload, expected);
  if (result.mode === "live") {
    const attestation = asAttestation(payload);
    const sdkResult = attestation ? await verifyWithSdk(attestation) : null;
    if (sdkResult === false) {
      const signature = result.checks.find((check) => check.id === "signature");
      if (signature) {
        signature.ok = false;
        signature.detail = "Primus SDK rejected the attestor signature.";
      }
      result.ok = false;
    }
  }
  return Response.json(result);
}

function expectedFrom(payload: unknown): { name?: string; version?: string; advisoryCount?: number } | undefined {
  if (!payload || typeof payload !== "object" || !("expected" in payload)) return undefined;
  const expected = (payload as { expected?: unknown }).expected;
  if (!expected || typeof expected !== "object") return undefined;
  const value = expected as { name?: unknown; version?: unknown; advisoryCount?: unknown };
  return {
    name: typeof value.name === "string" ? value.name : undefined,
    version: typeof value.version === "string" ? value.version : undefined,
    advisoryCount: typeof value.advisoryCount === "number" ? value.advisoryCount : undefined,
  };
}
