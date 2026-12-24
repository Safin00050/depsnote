import { loadReceipt } from "@/lib/receipts";
import { receiptMarkdown } from "@/lib/report";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const receipt = loadReceipt(decodeURIComponent(id));
  if (!receipt) {
    return Response.json({ error: "Receipt not found." }, { status: 404 });
  }
  const url = new URL(request.url);
  if (url.searchParams.get("format") === "md") {
    return new Response(receiptMarkdown(receipt), {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": `attachment; filename="depsnote-${receipt.name}-${receipt.version}.md"`,
      },
    });
  }
  if (url.searchParams.get("format") === "proof") {
    return new Response(JSON.stringify(receipt.attestation, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="depsnote-${receipt.name}-${receipt.version}-proof.json"`,
      },
    });
  }
  return Response.json({ receipt });
}
