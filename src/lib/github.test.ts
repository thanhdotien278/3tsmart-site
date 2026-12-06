import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { __resetGithubCacheForTest, getGithubStats, getRepoMeta } from './github.ts';

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

describe('github helpers', () => {
  beforeEach(() => {
    __resetGithubCacheForTest();
  });

  it('caches repo stars across getGithubStats and getRepoMeta and sends User-Agent', async () => {
    const calls: { url: string; userAgent: string | null }[] = [];
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input);
      const headers = new Headers(init?.headers);
      calls.push({ url, userAgent: headers.get('User-Agent') });
      if (url.endsWith('/releases/latest')) return jsonResponse({ tag_name: 'v1.2.0' });
      return jsonResponse({ stargazers_count: 5 });
    }) as typeof fetch;

    try {
      const stats = await getGithubStats(['thanhdotien278/DocManS']);
      assert.deepEqual(stats, { projects: 1, stars: 5 });

      const meta = await getRepoMeta('thanhdotien278/DocManS');
      assert.deepEqual(meta, { stars: 5, latestRelease: 'v1.2.0' });

      // /repos/thanhdotien278/DocManS called once, /releases/latest called once
      assert.equal(calls.length, 2);
      assert.ok(calls.every((c) => c.userAgent === '3tsmart-site'));
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('cools down on 403 rate limit without throwing or spamming warnings', async () => {
    let fetchCount = 0;
    const warnings: unknown[][] = [];
    const originalFetch = globalThis.fetch;
    const originalWarn = console.warn;

    const resetEpochSec = String(Math.floor(Date.now() / 1000) + 120);
    globalThis.fetch = (async () => {
      fetchCount += 1;
      return jsonResponse({ message: 'API rate limit exceeded' }, 403, {
        'x-ratelimit-remaining': '0',
        'x-ratelimit-reset': resetEpochSec,
      });
    }) as typeof fetch;
    console.warn = (...args: unknown[]) => {
      warnings.push(args);
    };

    try {
      const first = await getRepoMeta('thanhdotien278/DocManS');
      const second = await getRepoMeta('thanhdotien278/DocManS');
      const third = await getGithubStats(['thanhdotien278/DocManS']);

      assert.equal(first, null);
      assert.equal(second, null);
      assert.equal(third, null);
      assert.equal(fetchCount, 1);
      assert.equal(warnings.length, 1);
      assert.equal(typeof warnings[0][0], 'string');
    } finally {
      globalThis.fetch = originalFetch;
      console.warn = originalWarn;
    }
  });

  it('treats 404 on releases/latest as null and caches it', async () => {
    let releaseCalls = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = String(input);
      if (url.endsWith('/releases/latest')) {
        releaseCalls += 1;
        return jsonResponse({ message: 'Not Found' }, 404);
      }
      return jsonResponse({ stargazers_count: 3 });
    }) as typeof fetch;

    try {
      const first = await getRepoMeta('thanhdotien278/DocManS');
      const second = await getRepoMeta('thanhdotien278/DocManS');
      assert.deepEqual(first, { stars: 3, latestRelease: null });
      assert.deepEqual(second, { stars: 3, latestRelease: null });
      assert.equal(releaseCalls, 1);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('deduplicates concurrent requests for the same repo', async () => {
    let repoCalls = 0;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => {
      repoCalls += 1;
      await new Promise((r) => setTimeout(r, 10));
      return jsonResponse({ stargazers_count: 7 });
    }) as typeof fetch;

    try {
      const [a, b] = await Promise.all([
        getGithubStats(['thanhdotien278/DocManS']),
        getGithubStats(['thanhdotien278/DocManS']),
      ]);
      assert.deepEqual(a, { projects: 1, stars: 7 });
      assert.deepEqual(b, { projects: 1, stars: 7 });
      assert.equal(repoCalls, 1);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
