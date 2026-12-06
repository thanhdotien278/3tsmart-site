// Gọi GitHub API lúc build/dev, cache trong memory để tránh vượt rate limit (60 req/giờ khi không có token).
// Lỗi mạng hoặc rate limit => dùng cache cũ (nếu có) hoặc trả null, trang ẩn dòng thống kê.

const CACHE_TTL_MS = 10 * 60 * 1000;
const RATE_LIMIT_FALLBACK_MS = 5 * 60 * 1000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const repoStarsCache = new Map<string, CacheEntry<number>>();
const latestReleaseCache = new Map<string, CacheEntry<string | null>>();
const inFlight = new Map<string, Promise<unknown>>();

let rateLimitedUntil = 0;
let warnedRateLimit = false;

export function __resetGithubCacheForTest() {
  repoStarsCache.clear();
  latestReleaseCache.clear();
  inFlight.clear();
  rateLimitedUntil = 0;
  warnedRateLimit = false;
}

function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': '3tsmart-site',
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return headers;
}

function parseRateLimitUntil(res: Response, now: number): number {
  const resetHeader = res.headers.get('x-ratelimit-reset');
  if (resetHeader) {
    const resetMs = Number(resetHeader) * 1000;
    if (Number.isFinite(resetMs) && resetMs > now) return resetMs;
  }

  const retryAfter = res.headers.get('retry-after');
  if (retryAfter) {
    const retrySec = Number(retryAfter);
    if (Number.isFinite(retrySec) && retrySec > 0) return now + retrySec * 1000;
  }

  return now + RATE_LIMIT_FALLBACK_MS;
}

type ParseResult<T> = { cacheable: true; value: T } | { cacheable: false };

async function fetchCached<T>(
  key: string,
  cache: Map<string, CacheEntry<T>>,
  url: string,
  parse: (res: Response) => Promise<ParseResult<T>>,
  label: string,
): Promise<T | null> {
  const now = Date.now();
  const cached = cache.get(key);
  if (cached && cached.expiresAt > now) return cached.value;

  if (rateLimitedUntil > now) return cached ? cached.value : null;
  if (rateLimitedUntil > 0) {
    rateLimitedUntil = 0;
    warnedRateLimit = false;
  }

  const existing = inFlight.get(key) as Promise<T | null> | undefined;
  if (existing) return existing;

  const task = (async (): Promise<T | null> => {
    try {
      const res = await fetch(url, { headers: githubHeaders() });
      if (res.status === 403 || res.status === 429) {
        const current = Date.now();
        rateLimitedUntil = parseRateLimitUntil(res, current);
        if (!warnedRateLimit) {
          warnedRateLimit = true;
          const retryAt = new Date(rateLimitedUntil).toLocaleTimeString('vi-VN');
          console.warn(`[github] tạm dừng gọi API đến ${retryAt} (${label}: ${res.status})`);
        }
        return cached ? cached.value : null;
      }

      const parsed = await parse(res);
      if (parsed.cacheable) {
        cache.set(key, { value: parsed.value, expiresAt: Date.now() + CACHE_TTL_MS });
        return parsed.value;
      }

      console.warn(`[github] bỏ qua ${label}: HTTP ${res.status}`);
      return cached ? cached.value : null;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[github] bỏ qua ${label}: ${msg}`);
      return cached ? cached.value : null;
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, task);
  return task;
}

async function fetchRepoStars(repo: string): Promise<number | null> {
  return fetchCached<number>(
    `stars:${repo}`,
    repoStarsCache,
    `https://api.github.com/repos/${repo}`,
    async (res) => {
      if (!res.ok) return { cacheable: false };
      const data = (await res.json()) as { stargazers_count?: unknown };
      if (typeof data.stargazers_count !== 'number') return { cacheable: false };
      return { cacheable: true, value: data.stargazers_count };
    },
    `thống kê (${repo})`,
  );
}

async function fetchLatestRelease(repo: string): Promise<string | null> {
  return fetchCached<string | null>(
    `release:${repo}`,
    latestReleaseCache,
    `https://api.github.com/repos/${repo}/releases/latest`,
    async (res) => {
      if (res.status === 404) return { cacheable: true, value: null };
      if (!res.ok) return { cacheable: false };
      const data = (await res.json()) as { tag_name?: string };
      return { cacheable: true, value: data.tag_name ?? null };
    },
    `release (${repo})`,
  );
}

export async function getGithubStats(repos: string[]) {
  const stars = await Promise.all(repos.map(fetchRepoStars));
  if (stars.some((count) => count === null)) return null;
  return {
    projects: repos.length,
    stars: (stars as number[]).reduce((sum, count) => sum + count, 0),
  };
}

export async function getRepoMeta(
  repo: string,
): Promise<{ stars: number; latestRelease: string | null } | null> {
  const stars = await fetchRepoStars(repo);
  if (stars === null) return null;
  const latestRelease = await fetchLatestRelease(repo);
  return { stars, latestRelease };
}
