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
    return Response.json({ error: checked.error });
  }
  const result = await lookupVersion(checked.system, checked.name, checked.version);
  if (!result.ok) {
    return Response.json({ error: result.error });
  }
  return Response.json({ record: result.record });
}
