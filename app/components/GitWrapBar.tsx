"use client";

import React, { useEffect, useState } from "react";
import { Github, Sparkles, Loader2, ArrowUpRight } from "lucide-react";

interface GitWrapData {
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

export default function GitWrapBar({ isHeroDark }: { isHeroDark: boolean }) {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wrapList, setWrapList] = useState<GitWrapData[]>([]);

  // Load all wrapped users from Redis on mount
  useEffect(() => {
    fetch("/api/gitwrap")
      .then((res) => (res.ok ? res.json() : { entries: [] }))
      .then((data) => {
        if (Array.isArray(data.entries) && data.entries.length > 0) {
          setWrapList(data.entries);
        }
      })
      .catch(() => {
        // fail silently
      });
  }, []);

  const fetchGitWrap = async (targetUser: string) => {
    const clean = targetUser.trim().replace(/^@/, "");
    if (!clean) return;

    // Prevent duplicate username on client before making API request
    const existing = wrapList.find(
      (item) => item.user.login.toLowerCase() === clean.toLowerCase()
    );
    if (existing) {
      setError(`@${existing.user.login} is already in the GitWrap loop!`);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/gitwrap?username=${encodeURIComponent(clean)}`);
      const data: { entry?: GitWrapData; entries?: GitWrapData[]; error?: string } =
        await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Could not fetch GitHub profile");
      }

      if (Array.isArray(data.entries) && data.entries.length > 0) {
        setWrapList(data.entries);
      } else if (data.entry) {
        setWrapList((prev) => {
          const filtered = prev.filter(
            (item) => item.user.login.toLowerCase() !== data.entry!.user.login.toLowerCase()
          );
          return [data.entry!, ...filtered];
        });
      }
      setUsername("");
    } catch (err: any) {
      setError(err?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchGitWrap(username);
  };

  // Repeat list enough times per marquee half so the loop is always seamless across full screen width
  const repeatCount = wrapList.length > 0 ? Math.max(1, Math.ceil(6 / wrapList.length)) : 0;
  const marqueeCards =
    wrapList.length > 0
      ? Array.from({ length: repeatCount }, () => wrapList).flat()
      : [];

  return (
    <div className="relative z-30 w-full mb-8">
      <style>{`
        @keyframes gitwrapMarquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .gitwrap-track {
          display: flex;
          width: max-content;
          animation: gitwrapMarquee 26s linear infinite;
        }
        .gitwrap-track:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* GitWrap Input Bar (aligned with hero content) */}
      <div className="mx-auto max-w-[1280px]">
        <div
          className={`flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-3 p-3 sm:px-5 sm:py-3 transition-colors duration-300 ${
            isHeroDark
              ? "border-white/25 bg-[#111827] text-white shadow-[5px_5px_0px_0px_rgba(255,255,255,0.2)]"
              : "border-black bg-white text-black shadow-[5px_5px_0px_0px_rgba(0,0,0,1)]"
          }`}
        >
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1.5 border-2 border-black bg-kcc-gold text-black px-2.5 py-1 text-[0.65rem] font-black uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              GitWrap 2026
            </span>
            <span className={`text-xs sm:text-sm font-bold hidden md:inline ${isHeroDark ? "text-slate-300" : "text-black/75"}`}>
              Enter GitHub usernames to add them to the wrap loop
            </span>
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative flex-1">
              <Github className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="github username (e.g. torvalds)"
                className={`w-full pl-9 pr-3 py-2 text-xs sm:text-sm font-bold border-2 focus:outline-none transition-colors ${
                  isHeroDark
                    ? "bg-[#090d16] border-white/25 text-white placeholder:text-slate-500 focus:border-kcc-gold"
                    : "bg-[#FAF9F5] border-black text-black placeholder:text-black/40 focus:bg-white"
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !username.trim()}
              className="inline-flex items-center gap-1.5 border-2 border-black bg-kcc-green text-black px-4 py-2 text-xs sm:text-sm font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-50 cursor-pointer transition-all shrink-0"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Wrap 🎁"}
            </button>
          </form>
        </div>

        {error && (
          <div className="mt-2 inline-block border-2 border-black bg-[#FF6B6B] text-black px-3 py-1 text-xs font-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            {error}
          </div>
        )}
      </div>

      {/* Full-Width Edge-to-Edge Marquee (Loops All Stored Users from Redis) */}
      {marqueeCards.length > 0 && (
        <div
          className={`mt-4 w-screen relative left-1/2 -translate-x-1/2 overflow-hidden border-y-3 py-4 ${
            isHeroDark
              ? "border-white/25 bg-[#060913]"
              : "border-black bg-[#0B0F19]"
          }`}
        >
          <div className="gitwrap-track gap-5">
            {[0, 1].map((dupIndex) => (
              <div key={dupIndex} className="flex items-stretch gap-5 shrink-0 pr-5">
                {marqueeCards.map((item, cardIdx) => (
                  <a
                    key={`${dupIndex}-${item.user.login}-${cardIdx}`}
                    href={item.user.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 border-3 border-black bg-kcc-gold text-black px-5 py-3 shadow-[4px_4px_0px_0px_rgba(255,255,255,0.25)] min-w-[300px] hover:-translate-y-0.5 transition-transform no-underline"
                  >
                    <img
                      src={item.user.avatar_url}
                      alt={item.user.login}
                      className="w-14 h-14 rounded-none border-3 border-black object-cover shrink-0 bg-white"
                    />
                    <div className="min-w-0">
                      <div className="text-[0.6rem] font-black uppercase tracking-widest opacity-75">
                        2026 GitWrap
                      </div>
                      <div className="text-base font-black uppercase truncate flex items-center gap-1">
                        @{item.user.login}
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      </div>
                      <div className="text-xs font-extrabold mt-0.5">
                        {item.stats.developerVibe}
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
