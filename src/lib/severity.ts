export function severityFromScore(score: number | null): string {
  if (score == null || Number.isNaN(score)) return "unscored";
  if (score >= 9) return "critical";
  if (score >= 7) return "high";
  if (score >= 4) return "medium";
  if (score > 0) return "low";
  return "none";
}

export function formatScore(score: number | null): string {
  if (score == null) return "no CVSS";
  return score.toFixed(1);
}
