import { hasRedis, redis } from "@/lib/redis";

const memory = new Map();

function clientIp(request) {
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "local"
  );
}

/** Counts a hit and returns true once the caller is over the limit. */
export async function isRateLimited(request, name, { limit, windowSeconds }) {
  const window = Math.floor(Date.now() / 1000 / windowSeconds);
  const key = `portfolio:rate:${name}:${clientIp(request)}:${window}`;

  if (hasRedis) {
    try {
      const hits = await redis("INCR", key);
      if (hits === 1) await redis("EXPIRE", key, windowSeconds);
      return hits > limit;
    } catch (error) {
      console.error("[rate-limit] Falling back to memory:", error);
    }
  }

  if (memory.size > 5000) memory.clear();
  const hits = (memory.get(key) ?? 0) + 1;
  memory.set(key, hits);
  return hits > limit;
}
