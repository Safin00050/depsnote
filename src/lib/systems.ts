import { SYSTEMS, type SystemId } from "./types";

const SYSTEM_SET = new Set<string>(SYSTEMS);

export function isSystemId(value: string): value is SystemId {
  return SYSTEM_SET.has(value);
}

export function normalizeSystem(value: string): SystemId | null {
  const lowered = value.trim().toLowerCase();
  if (lowered === "golang" || lowered === "gomod") return "go";
  if (lowered === "crates" || lowered === "crates.io") return "cargo";
  if (lowered === "pip") return "pypi";
  return isSystemId(lowered) ? lowered : null;
}

export function normalizePackageName(system: SystemId, name: string): string {
  const trimmed = name.trim();
  if (system === "pypi") {
    return trimmed.toLowerCase().replace(/[-_.]+/g, "-");
  }
  return trimmed;
}

export function versionUrl(system: SystemId, name: string, version: string): string {
  const encodedName = encodeURIComponent(normalizePackageName(system, name));
  const encodedVersion = encodeURIComponent(version.trim());
  return `https://api.deps.dev/v3/systems/${system}/packages/${encodedName}/versions/${encodedVersion}`;
}

export function packageUrl(system: SystemId, name: string): string {
  const encodedName = encodeURIComponent(normalizePackageName(system, name));
  return `https://api.deps.dev/v3/systems/${system}/packages/${encodedName}`;
}

export function advisoryUrl(id: string): string {
  return `https://api.deps.dev/v3/advisories/${encodeURIComponent(id)}`;
}

export function osvUrl(id: string): string {
  return `https://osv.dev/vulnerability/${encodeURIComponent(id)}`;
}

const NAME_RE = /^[@a-zA-Z0-9._~:/+-]{1,214}$/;
const VERSION_RE = /^[a-zA-Z0-9._+:-]{1,128}$/;

export function validateLookup(systemRaw: string, nameRaw: string, versionRaw: string) {
  const system = normalizeSystem(systemRaw);
  if (!system) {
    return { ok: false as const, error: "Pick npm, PyPI, Go, Cargo, or Maven." };
  }
  const name = normalizePackageName(system, nameRaw);
  const version = versionRaw.trim();
  if (!name || !NAME_RE.test(name)) {
    return { ok: false as const, error: "That package name does not look usable." };
  }
  if (!version || !VERSION_RE.test(version)) {
    return { ok: false as const, error: "Enter an exact version, like 4.17.20." };
  }
  return { ok: true as const, system, name, version };
}

export function hostOf(url: string): string | null {
  try {
    return new URL(url).host;
  } catch {
    return null;
  }
}
