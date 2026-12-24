import { allow, clientKey } from "@/lib/limit";
import { checkProject, parsePackageJson, parseRequirements } from "@/lib/project";
import { normalizeSystem } from "@/lib/systems";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  if (!allow(`project:${clientKey(request)}`, 12, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many project checks. Wait a few minutes." }, { status: 429 });
  }

  let body: { text?: string; kind?: string; system?: string };
  try {
    body = (await request.json()) as { text?: string; kind?: string; system?: string };
  } catch {
    return Response.json({ error: "Paste a package.json or requirements.txt." }, { status: 400 });
  }

  const text = body.text?.trim() ?? "";
  if (!text) {
    return Response.json({ error: "The file is empty." }, { status: 400 });
  }
  if (text.length > 200_000) {
    return Response.json({ error: "That file is too large for this check." }, { status: 400 });
  }

  const kind = body.kind === "requirements" || text.includes("==") && !text.trim().startsWith("{")
    ? "requirements"
    : "package";
  const system = kind === "requirements" ? "pypi" : normalizeSystem(body.system ?? "npm") ?? "npm";

  try {
    const deps = kind === "requirements" ? parseRequirements(text) : parsePackageJson(text);
    if (deps.length === 0) {
      return Response.json({ error: "No dependencies found in that file." }, { status: 400 });
    }
    const rows = await checkProject(system, deps);
    return Response.json({
      system,
      kind,
      truncated: deps.length > 40,
      total: deps.length,
      rows,
    });
  } catch {
    return Response.json({ error: "Could not parse that file." }, { status: 400 });
  }
}
