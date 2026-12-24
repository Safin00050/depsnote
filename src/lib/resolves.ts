import type { PrimusResolve } from "./types";

export const VERSION_RESOLVES: PrimusResolve[] = [
  { keyName: "name", parseType: "json", parsePath: "$.versionKey.name" },
  { keyName: "version", parseType: "json", parsePath: "$.versionKey.version" },
  { keyName: "system", parseType: "json", parsePath: "$.versionKey.system" },
  { keyName: "licenses", parseType: "json", parsePath: "$.licenses" },
  { keyName: "isDeprecated", parseType: "json", parsePath: "$.isDeprecated" },
  { keyName: "advisoryKeys", parseType: "json", parsePath: "$.advisoryKeys" },
];

export function batchResolves(index: number): PrimusResolve[] {
  return VERSION_RESOLVES.map((item) => ({
    ...item,
    keyName: `p${index}.${item.keyName}`,
  }));
}

export function disclosedFromData(data: string, prefix = "") {
  let parsed: Record<string, unknown> = {};
  try {
    const value = JSON.parse(data) as unknown;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      parsed = value as Record<string, unknown>;
    }
  } catch {
    parsed = {};
  }

  const read = (key: string) => parsed[`${prefix}${key}`] ?? (!prefix ? firstPrefixed(parsed, key) : undefined);
  const advisoryRaw = read("advisoryKeys");
  let advisoryCount = 0;
  if (Array.isArray(advisoryRaw)) advisoryCount = advisoryRaw.length;
  else if (typeof advisoryRaw === "string" && advisoryRaw.trim()) {
    try {
      const nested = JSON.parse(advisoryRaw) as unknown;
      advisoryCount = Array.isArray(nested) ? nested.length : 0;
    } catch {
      advisoryCount = 0;
    }
  }

  return {
    name: stringifyField(read("name")),
    version: stringifyField(read("version")),
    system: stringifyField(read("system")),
    licenses: stringifyField(read("licenses")),
    isDeprecated: stringifyField(read("isDeprecated")),
    advisoryKeys: stringifyField(advisoryRaw),
    advisoryCount,
  };
}

function firstPrefixed(parsed: Record<string, unknown>, key: string): unknown {
  const match = Object.keys(parsed).find((name) => name === key || name.endsWith(`.${key}`));
  return match ? parsed[match] : undefined;
}

function stringifyField(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  return JSON.stringify(value);
}
