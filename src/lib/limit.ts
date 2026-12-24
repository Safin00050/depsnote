const hits = globalThis as unknown as { depsnoteHits?: Map<string, number[]> };

function bucket(): Map<string, number[]> {
  hits.depsnoteHits ??= new Map();
  return hits.depsnoteHits;
}

export function allow(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const list = (bucket().get(key) ?? []).filter((stamp) => now - stamp < windowMs);
  if (list.length >= max) {
    bucket().set(key, list);
    return false;
  }
  list.push(now);
  bucket().set(key, list);
  return true;
}

export function clientKey(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}
