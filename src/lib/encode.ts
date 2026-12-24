import { deflateSync, inflateSync } from "node:zlib";
import type { Receipt } from "./types";

const PREFIX = "n.";
const MAX_INFLATED = 250_000;

export function encodeReceiptId(receipt: Omit<Receipt, "id">): string {
  const packed = deflateSync(Buffer.from(JSON.stringify(receipt), "utf8"), { level: 9 });
  return PREFIX + packed.toString("base64url");
}

export function decodeReceiptId(id: string): Receipt | null {
  if (!id.startsWith(PREFIX)) return null;
  try {
    const packed = Buffer.from(id.slice(PREFIX.length), "base64url");
    const json = inflateSync(packed, { maxOutputLength: MAX_INFLATED }).toString("utf8");
    const parsed = JSON.parse(json) as Receipt;
    if (!parsed || typeof parsed !== "object" || !parsed.attestation) return null;
    return { ...parsed, id };
  } catch {
    return null;
  }
}

export function isPackedId(id: string): boolean {
  return id.startsWith(PREFIX) && id.length < 24_000;
}
