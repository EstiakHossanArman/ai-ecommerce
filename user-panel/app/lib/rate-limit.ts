const hits = new Map<string, { count: number; reset: number }>();

/** Simple in-memory limiter (per server instance). Returns true when the caller should be blocked. */
export function isLimited(key: string, max = 8, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > max;
}
export const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
