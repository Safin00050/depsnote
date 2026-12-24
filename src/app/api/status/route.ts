import { primusConfigured, registryAddress } from "@/lib/mode";

export const runtime = "nodejs";

export async function GET() {
  return Response.json({
    mode: primusConfigured() ? "live" : "demo",
    registry: registryAddress(),
  });
}
