// Gọi GitHub API lúc build. Lỗi mạng hoặc rate limit => trả null, trang ẩn dòng thống kê.
export async function getGithubStats(repos: string[]) {
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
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
