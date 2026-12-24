import { SAMPLE_RECEIPTS } from "@/lib/samples";

export const runtime = "nodejs";

export async function GET() {
  return Response.json({
    receipts: SAMPLE_RECEIPTS.map((receipt) => ({
      id: receipt.id,
      name: receipt.name,
      version: receipt.version,
      system: receipt.system,
      status: receipt.status,
      createdAt: receipt.createdAt,
      advisoryCount: receipt.advisoryKeys.length,
    })),
  });
}
