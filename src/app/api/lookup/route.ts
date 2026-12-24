import { lookupVersion } from "@/lib/deps";
import { validateLookup } from "@/lib/systems";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const checked = validateLookup(
    url.searchParams.get("system") ?? "npm",
    url.searchParams.get("name") ?? "",
    url.searchParams.get("version") ?? "",
  );
  if (!checked.ok) {
    return Response.json({ error: checked.error }, { status: 400 });
  }
  const result = await lookupVersion(checked.system, checked.name, checked.version);
  if (!result.ok) {
    const status = result.status === 404 ? 404 : result.status === 400 ? 400 : 502;
    return Response.json({ error: result.error }, { status });
  }
  return Response.json({ record: result.record });
}
