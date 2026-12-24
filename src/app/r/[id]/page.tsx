import { notFound } from "next/navigation";
import { loadReceipt } from "@/lib/receipts";
import { ReceiptClient } from "./ReceiptClient";

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const receiptId = decodeURIComponent(id);
  if (!loadReceipt(receiptId)) notFound();
  return <ReceiptClient id={receiptId} />;
}
