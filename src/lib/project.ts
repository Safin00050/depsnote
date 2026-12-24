import { lookupVersion, mapPool, resolveDefaultVersion } from "./deps";
import { normalizePackageName, validateLookup } from "./systems";
import type { SystemId, VersionRecord } from "./types";

export type ProjectDep = {
  name: string;
  spec: string;
  group: string;
};

export type ProjectRow = {
  name: string;
  spec: string;
  group: string;
  version: string | null;
  record: VersionRecord | null;
  error: string | null;
};

const EXACT = /^[0-9]+(\.[0-9A-Za-z-]+)*([.+_-][0-9A-Za-z.-]+)?$/;

export function parsePackageJson(text: string): ProjectDep[] {
  const parsed = JSON.parse(text) as Record<string, unknown>;
  const groups = ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"] as const;
  const rows: ProjectDep[] = [];
  for (const group of groups) {
    const block = parsed[group];
    if (!block || typeof block !== "object" || Array.isArray(block)) continue;
    for (const [name, spec] of Object.entries(block as Record<string, unknown>)) {
      if (typeof spec !== "string") continue;
      rows.push({ name, spec, group });
    }
  }
  return rows;
}

export function parseRequirements(text: string): ProjectDep[] {
  const rows: ProjectDep[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    if (!line || line.startsWith("-")) continue;
    const match = line.match(/^([A-Za-z0-9._-]+)\s*(.*)$/);
    if (!match) continue;
    rows.push({
      name: normalizePackageName("pypi", match[1]),
      spec: match[2].trim() || "*",
      group: "requirements",
    });
  }
  return rows;
}

function exactVersion(spec: string): string | null {
  const cleaned = spec.trim().replace(/^==/, "").replace(/^[~^]=?/, "");
  if (EXACT.test(cleaned) && !spec.includes("||") && !spec.includes(" ") && !spec.includes(",")) {
    if (spec.startsWith("^") || spec.startsWith("~") || spec.startsWith(">") || spec.startsWith("<")) {
      return cleaned;
    }
    if (spec === cleaned || spec === `==${cleaned}` || spec === `=${cleaned}`) return cleaned;
  }
  if (/^==\s*[0-9]/.test(spec)) return spec.replace(/^==\s*/, "");
  return null;
}

export async function checkProject(
  system: SystemId,
  deps: ProjectDep[],
): Promise<ProjectRow[]> {
  const limited = deps.slice(0, 40);
  return mapPool(limited, 4, async (dep) => {
    const wanted = exactVersion(dep.spec);
    let version = wanted;
    let resolvedFrom: string | undefined;
    if (!version) {
      const fallback = await resolveDefaultVersion(system, dep.name);
      if (!fallback.ok) {
        return { ...dep, version: null, record: null, error: fallback.error };
      }
      version = fallback.version;
      resolvedFrom = dep.spec;
    } else {
      const check = validateLookup(system, dep.name, version);
      if (!check.ok) {
        return { ...dep, version, record: null, error: check.error };
      }
    }

    const lookup = await lookupVersion(system, dep.name, version);
    if (!lookup.ok && wanted) {
      const fallback = await resolveDefaultVersion(system, dep.name);
      if (fallback.ok) {
        const second = await lookupVersion(system, dep.name, fallback.version);
        if (second.ok) {
          second.record.resolvedFrom = dep.spec;
          return { ...dep, version: fallback.version, record: second.record, error: null };
        }
      }
    }
    if (!lookup.ok) {
      return { ...dep, version, record: null, error: lookup.error };
    }
    if (resolvedFrom) lookup.record.resolvedFrom = resolvedFrom;
    return { ...dep, version: lookup.record.version, record: lookup.record, error: null };
  });
}
