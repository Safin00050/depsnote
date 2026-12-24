import { advisoryUrl, osvUrl, packageUrl, versionUrl } from "./systems";
import { severityFromScore } from "./severity";
import { statusOf } from "./status";
import type { Advisory, SystemId, VersionRecord } from "./types";

const DEPS_HOST = "api.deps.dev";

type DepsVersion = {
  versionKey?: { system?: string; name?: string; version?: string };
  publishedAt?: string;
  isDeprecated?: boolean;
  deprecatedReason?: string;
  licenses?: string[];
  advisoryKeys?: { id?: string }[];
};

type DepsPackage = {
  versions?: {
    versionKey?: { version?: string };
    isDefault?: boolean;
  }[];
};

type DepsAdvisory = {
  advisoryKey?: { id?: string };
  url?: string;
  title?: string;
  aliases?: string[];
  cvss3Score?: number;
};

async function depsGet<T>(url: string): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { ok: false, status: 400, error: "Bad deps.dev URL." };
  }
  if (parsed.protocol !== "https:" || parsed.host !== DEPS_HOST) {
    return { ok: false, status: 400, error: "Depsnote only talks to api.deps.dev." };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
      cache: "no-store",
    });
    if (response.status === 404) {
      return { ok: false, status: 404, error: "deps.dev has no record for that package version." };
    }
    if (!response.ok) {
      return { ok: false, status: response.status, error: `deps.dev returned ${response.status}.` };
    }
    const data = (await response.json()) as T;
    return { ok: true, data };
  } catch (error) {
    const message = error instanceof Error && error.name === "AbortError"
      ? "deps.dev took too long to answer."
      : "Could not reach api.deps.dev.";
    return { ok: false, status: 502, error: message };
  } finally {
    clearTimeout(timer);
  }
}

async function loadAdvisory(id: string): Promise<Advisory> {
  const result = await depsGet<DepsAdvisory>(advisoryUrl(id));
  if (!result.ok) {
    return {
      id,
      title: id,
      url: osvUrl(id),
      aliases: [],
      cvss3Score: null,
      severity: "unscored",
    };
  }
  const score = typeof result.data.cvss3Score === "number" ? result.data.cvss3Score : null;
  return {
    id: result.data.advisoryKey?.id || id,
    title: result.data.title?.trim() || id,
    url: result.data.url || osvUrl(id),
    aliases: Array.isArray(result.data.aliases) ? result.data.aliases : [],
    cvss3Score: score,
    severity: severityFromScore(score),
  };
}

export async function lookupVersion(
  system: SystemId,
  name: string,
  version: string,
): Promise<{ ok: true; record: VersionRecord } | { ok: false; status: number; error: string }> {
  const requestUrl = versionUrl(system, name, version);
  const result = await depsGet<DepsVersion>(requestUrl);
  if (!result.ok) return result;

  const advisoryKeys = (result.data.advisoryKeys ?? [])
    .map((item) => item.id?.trim() ?? "")
    .filter(Boolean);
  const advisories = await Promise.all(advisoryKeys.slice(0, 25).map(loadAdvisory));
  const licenses = Array.isArray(result.data.licenses)
    ? result.data.licenses.filter((item) => typeof item === "string" && item.trim())
    : [];

  const record: VersionRecord = {
    system,
    name: result.data.versionKey?.name || name,
    version: result.data.versionKey?.version || version,
    requestUrl,
    publishedAt: result.data.publishedAt ?? null,
    licenses,
    isDeprecated: Boolean(result.data.isDeprecated),
    deprecatedReason: result.data.deprecatedReason?.trim() ?? "",
    advisoryKeys,
    advisories,
    status: "clean",
  };
  record.status = statusOf(record);
  return { ok: true, record };
}

export async function resolveDefaultVersion(
  system: SystemId,
  name: string,
): Promise<{ ok: true; version: string } | { ok: false; status: number; error: string }> {
  const result = await depsGet<DepsPackage>(packageUrl(system, name));
  if (!result.ok) return result;
  const versions = result.data.versions ?? [];
  const preferred = versions.find((item) => item.isDefault)?.versionKey?.version
    ?? versions.at(-1)?.versionKey?.version;
  if (!preferred) {
    return { ok: false, status: 404, error: "deps.dev listed no versions for that package." };
  }
  return { ok: true, version: preferred };
}

export async function mapPool<T, R>(items: T[], limit: number, worker: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const index = next;
      next += 1;
      out[index] = await worker(items[index]);
    }
  }
  const runners = Array.from({ length: Math.min(limit, items.length) }, () => run());
  await Promise.all(runners);
  return out;
}
