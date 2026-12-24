import type { Receipt, RecheckDiff } from "./types";

function formatDay(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function diffReceipts(previous: Receipt, current: Receipt): RecheckDiff {
  const before = new Set(previous.advisoryKeys);
  const after = new Set(current.advisoryKeys);
  const added = current.advisoryKeys.filter((id) => !before.has(id));
  const removed = previous.advisoryKeys.filter((id) => !after.has(id));
  const unchanged = current.advisoryKeys.filter((id) => before.has(id));
  const deprecatedChanged = previous.isDeprecated !== current.isDeprecated;
  const licensesChanged = previous.licenses.join("|") !== current.licenses.join("|");

  let summary = "Nothing changed since the earlier note.";
  if (added.length > 0) {
    summary = `${added.length} new advisor${added.length === 1 ? "y" : "ies"} since ${formatDay(previous.createdAt)}.`;
  } else if (removed.length > 0) {
    summary = `${removed.length} advisor${removed.length === 1 ? "y" : "ies"} dropped off since ${formatDay(previous.createdAt)}.`;
  } else if (deprecatedChanged) {
    summary = current.isDeprecated
      ? `This version was marked deprecated after ${formatDay(previous.createdAt)}.`
      : `The deprecated flag cleared after ${formatDay(previous.createdAt)}.`;
  } else if (licensesChanged) {
    summary = `The license list changed after ${formatDay(previous.createdAt)}.`;
  }

  return {
    previousId: previous.id,
    currentId: current.id,
    previousAt: previous.createdAt,
    currentAt: current.createdAt,
    added,
    removed,
    unchanged,
    deprecatedChanged,
    licensesChanged,
    summary,
  };
}
