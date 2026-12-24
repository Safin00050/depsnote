import { decodeReceiptId, encodeReceiptId } from "./encode";
import { sampleById } from "./samples";
import type { Receipt } from "./types";

const memory = globalThis as unknown as { depsnoteReceipts?: Map<string, Receipt> };

function store(): Map<string, Receipt> {
  memory.depsnoteReceipts ??= new Map();
  return memory.depsnoteReceipts;
}

function withoutId(receipt: Omit<Receipt, "id"> & { id?: string }): Omit<Receipt, "id"> {
  const copy = { ...receipt };
  delete copy.id;
  return copy;
}

export function saveReceipt(receipt: Omit<Receipt, "id"> & { id?: string }): Receipt {
  const id = receipt.id && !receipt.id.startsWith("n.")
    ? receipt.id
    : encodeReceiptId(withoutId(receipt));
  const saved = { ...receipt, id };
  store().set(id, saved);
  return saved;
}

export function loadReceipt(id: string): Receipt | null {
  const sample = sampleById(id);
  if (sample) return sample;
  const cached = store().get(id);
  if (cached) return cached;
  return decodeReceiptId(id);
}

export function receiptPath(id: string): string {
  return `/r/${encodeURIComponent(id)}`;
}
