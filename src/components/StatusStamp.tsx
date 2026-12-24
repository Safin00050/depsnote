import { statusLabel } from "@/lib/status";
import type { PackageStatus } from "@/lib/types";

export function StatusStamp({ status }: { status: PackageStatus | "ok" | "fail" }) {
  const label = status === "ok" ? "Verified" : status === "fail" ? "Failed" : statusLabel(status);
  return <span className={`stamp ${status}`}>{label}</span>;
}
