import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";

export interface GitWrapEntry {
  user: {
    login: string;
    name: string;
    avatar_url: string;
    followers: number;
    following: number;
    public_repos: number;
    memberSince: number;
    html_url: string;
  };
  stats: {
    totalStars: number;
    totalForks: number;
    topLanguage: string;
    topLanguages: { name: string; count: number }[];
    topRepo: { name: string; stars: number; language: string | null } | null;
    recentPushes: number;
    recentPRs: number;
    developerVibe: string;
  };
}

const REDIS_KEY = "kcc:gitwrap:entries";
const MAX_ENTRIES = 50;

async function getStoredEntries(): Promise<GitWrapEntry[]> {
  if (!redis) return [];
  try {
    const data = await redis.get<GitWrapEntry[]>(REDIS_KEY);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Failed to read GitWrap entries from Redis:", err);
    return [];
  }
}

async function saveEntryToRedis(entry: GitWrapEntry): Promise<GitWrapEntry[]> {
  const existing = await getStoredEntries();
  const filtered = existing.filter(
    (item) => item.user.login.toLowerCase() !== entry.user.login.toLowerCase()
  );
  const updated = [entry, ...filtered].slice(0, MAX_ENTRIES);

  if (redis) {
    try {
      await redis.set(REDIS_KEY, updated);
    } catch (err) {
      console.error("Failed to save GitWrap entry to Redis:", err);
    }
  }
  return updated;
}

export async function GET(request: NextRequest) {
  const username = request.nextUrl.searchParams.get("username")?.trim();

  // If no username is provided, return all stored GitWrap entries from Redis
  if (!username) {
    const entries = await getStoredEntries();
    return NextResponse.json({ entries });
  }

  const cleanUsername = username.replace(/^@/, "");
  if (!/^[a-zA-Z0-9-]+$/.test(cleanUsername)) {
    return NextResponse.json({ error: "Invalid GitHub username" }, { status: 400 });
  }

  // Prevent duplicate username in Redis before calling GitHub API
  const existingEntries = await getStoredEntries();
  const alreadyWrapped = existingEntries.find(
    (item) => item.user.login.toLowerCase() === cleanUsername.toLowerCase()
  );
  if (alreadyWrapped) {
    return NextResponse.json(
      {
        error: `@${alreadyWrapped.user.login} is already in the GitWrap loop!`,
        alreadyExists: true,
        entries: existingEntries,
      },
      { status: 409 }
    );
  }

  const token = process.env.GITHUB_TOKEN;
  const headers: HeadersInit = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "KeralaCodersCafe-GitWrap",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const [userRes, reposRes, eventsRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(cleanUsername)}`, {
        headers,
        next: { revalidate: 3600 },
      }),
      fetch(`https://api.github.com/users/${encodeURIComponent(cleanUsername)}/repos?sort=updated&per_page=100`, {
        headers,
        next: { revalidate: 3600 },
      }),
      fetch(`https://api.github.com/users/${encodeURIComponent(cleanUsername)}/events/public?per_page=100`, {
        headers,
        next: { revalidate: 1800 },
      }),
    ]);

    if (userRes.status === 404) {
      return NextResponse.json({ error: `User "${cleanUsername}" not found on GitHub` }, { status: 404 });
    }

    if (!userRes.ok) {
      return NextResponse.json(
        { error: `GitHub API error (${userRes.status})` },
        { status: userRes.status }
      );
    }

    const user = await userRes.json();
    const repos = reposRes.ok ? await reposRes.json() : [];
    const events = eventsRes.ok ? await eventsRes.json() : [];

    let totalStars = 0;
    let totalForks = 0;
    const langCounts: Record<string, number> = {};
    let topRepo: { name: string; stars: number; language: string | null } | null = null;

    if (Array.isArray(repos)) {
      for (const repo of repos) {
        const stars = repo.stargazers_count || 0;
        totalStars += stars;
        totalForks += repo.forks_count || 0;

        if (repo.language) {
          langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
        }

        if (!topRepo || stars > topRepo.stars) {
          topRepo = {
            name: repo.name,
            stars,
            language: repo.language || null,
          };
        }
      }
    }

    const topLanguages = Object.entries(langCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, count]) => ({ name, count }));

    let recentPushes = 0;
    let recentPRs = 0;
    if (Array.isArray(events)) {
      for (const ev of events) {
        if (ev.type === "PushEvent") {
          recentPushes += ev.payload?.size || 1;
        } else if (ev.type === "PullRequestEvent") {
          recentPRs += 1;
        }
      }
    }

    const developerVibe =
      totalStars >= 100
        ? "Open Source Legend 🌟"
        : recentPushes >= 25
        ? "Commit Machine 🚀"
        : (user.public_repos || 0) >= 20
        ? "Serial Builder ⚡"
        : "Code Explorer ✨";

    const memberSince = user.created_at
      ? new Date(user.created_at).getFullYear()
      : 2026;

    const entry: GitWrapEntry = {
      user: {
        login: user.login,
        name: user.name || user.login,
        avatar_url: user.avatar_url,
        followers: user.followers || 0,
        following: user.following || 0,
        public_repos: user.public_repos || 0,
        memberSince,
        html_url: user.html_url,
      },
      stats: {
        totalStars,
        totalForks,
        topLanguage: topLanguages[0]?.name || "Polyglot",
        topLanguages,
        topRepo,
        recentPushes,
        recentPRs,
        developerVibe,
      },
    };

    const entries = await saveEntryToRedis(entry);

    return NextResponse.json({ entry, entries });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to generate GitWrap" },
      { status: 500 }
    );
  }
}
