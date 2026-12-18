/** Tiny in-memory per-key limiter. Resets on restart; swap for Redis/Upstash at scale. */
export function createRateLimiter(max: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return function check(key: string): { allowed: boolean; retryAfter: number } {
    const now = Date.now();
    // Opportunistic cleanup keeps the map small without a timer
    if (hits.size > 500) for (const [k, v] of hits) if (now >= v.resetAt) hits.delete(k);
    const e = hits.get(key);
    if (!e || now >= e.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, retryAfter: 0 };
    }
    if (e.count >= max) return { allowed: false, retryAfter: Math.ceil((e.resetAt - now) / 1000) };
    e.count += 1;
    return { allowed: true, retryAfter: 0 };
  };
}
