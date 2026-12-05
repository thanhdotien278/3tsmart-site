// Gọi GitHub API lúc build. Lỗi mạng hoặc rate limit => trả null, trang ẩn dòng thống kê.
function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return headers;
}

export async function getGithubStats(repos: string[]) {
  const headers = githubHeaders();
  try {
    const stars = await Promise.all(
      repos.map(async (repo) => {
        const res = await fetch(`https://api.github.com/repos/${repo}`, { headers });
        if (!res.ok) throw new Error(`${repo}: ${res.status}`);
        return ((await res.json()) as { stargazers_count: number }).stargazers_count;
      }),
    );
    return { projects: repos.length, stars: stars.reduce((a, b) => a + b, 0) };
  } catch (err) {
    console.warn('[github] bỏ qua thống kê:', err);
    return null;
  }
}

export async function getRepoMeta(
  repo: string,
): Promise<{ stars: number; latestRelease: string | null } | null> {
  const headers = githubHeaders();
  try {
    const repoRes = await fetch(`https://api.github.com/repos/${repo}`, { headers });
    if (!repoRes.ok) throw new Error(`${repo}: ${repoRes.status}`);
    const { stargazers_count: stars } = (await repoRes.json()) as { stargazers_count: number };

    let latestRelease: string | null = null;
    try {
      const relRes = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers });
      if (relRes.ok) {
        const relData = (await relRes.json()) as { tag_name?: string };
        latestRelease = relData.tag_name ?? null;
      }
    } catch {
      latestRelease = null;
    }

    return { stars, latestRelease };
  } catch (err) {
    console.warn('[github] bỏ qua metadata repo:', err);
    return null;
  }
}
