interface RateLimitEntry {
  timestamps: number[];
}

const DEFAULT_MAX_REQUESTS = 5;
const DEFAULT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

const globalForRateLimit = globalThis as unknown as {
  __klarityRateLimitStore?: Map<string, RateLimitEntry>;
};

const store =
  globalForRateLimit.__klarityRateLimitStore ??
  (globalForRateLimit.__klarityRateLimitStore = new Map<string, RateLimitEntry>());

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Simple sliding-window in-memory rate limiter keyed by client identifier (IP).
 */
export function checkRateLimit(
  key: string,
  maxRequests = DEFAULT_MAX_REQUESTS,
  windowMs = DEFAULT_WINDOW_MS
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;

  // Prune stale keys occasionally to prevent unbounded memory growth
  if (store.size > 1000) {
    for (const [k, entry] of store.entries()) {
      const recent = entry.timestamps.filter((t) => t > cutoff);
      if (recent.length === 0) {
        store.delete(k);
      } else {
        entry.timestamps = recent;
      }
    }
  }

  const existing = store.get(key);
  const activeTimestamps = (existing?.timestamps ?? []).filter((t) => t > cutoff);

  if (activeTimestamps.length >= maxRequests) {
    const oldest = activeTimestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    store.set(key, { timestamps: activeTimestamps });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  activeTimestamps.push(now);
  store.set(key, { timestamps: activeTimestamps });

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - activeTimestamps.length),
    retryAfterSeconds: 0,
  };
}
