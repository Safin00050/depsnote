import type { PackageStatus, VersionRecord } from "./types";

export function statusOf(record: Pick<VersionRecord, "isDeprecated" | "advisoryKeys">): PackageStatus {
  if (record.isDeprecated) return "deprecated";
  if (record.advisoryKeys.length > 0) return "advisories";
  return "clean";
}

export function statusLabel(status: PackageStatus): string {
  if (status === "deprecated") return "Deprecated";
  if (status === "advisories") return "Has advisories";
  return "Clean";
}
