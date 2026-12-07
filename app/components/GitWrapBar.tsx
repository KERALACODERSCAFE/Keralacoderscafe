"use client";

import React, { useState } from "react";
import { Github, Sparkles, X, Loader2, ArrowUpRight } from "lucide-react";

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
  const [wrapData, setWrapData] = useState<GitWrapData | null>(null);

  const fetchGitWrap = async (targetUser: string) => {
    const clean = targetUser.trim().replace(/^@/, "");
    if (!clean) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/gitwrap?username=${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not fetch GitHub profile");
      }
      setWrapData(data);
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
          animation: gitwrapMarquee 24s linear infinite;
        }
        .gitwrap-track:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* GitWrap Input Bar (aligned with hero content, avoiding pull rope) */}
      <div className="mx-auto max-w-[1280px] pr-14 sm:pr-20 lg:pr-24">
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
              Enter your GitHub username to wrap your year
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

            {wrapData && (
              <button
                type="button"
                onClick={() => {
                  setWrapData(null);
                  setError(null);
                }}
                aria-label="Close GitWrap marquee"
                className={`p-2 border-2 cursor-pointer transition-colors ${
                  isHeroDark
                    ? "border-white/25 bg-[#090d16] text-white hover:bg-white/10"
                    : "border-black bg-white text-black hover:bg-slate-100"
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </form>
        </div>

        {error && (
          <div className="mt-2 inline-block border-2 border-black bg-[#FF6B6B] text-black px-3 py-1 text-xs font-black uppercase shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            {error}
          </div>
        )}
      </div>

      {/* Full-Width Edge-to-Edge Marquee (No Margin, Yellow Profile Card Only) */}
      {wrapData && (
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
                {[0, 1, 2, 3, 4, 5].map((cardIdx) => (
                  <a
                    key={cardIdx}
                    href={wrapData.user.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 border-3 border-black bg-kcc-gold text-black px-5 py-3 shadow-[4px_4px_0px_0px_rgba(255,255,255,0.25)] min-w-[300px] hover:-translate-y-0.5 transition-transform no-underline"
                  >
                    <img
                      src={wrapData.user.avatar_url}
                      alt={wrapData.user.login}
                      className="w-14 h-14 rounded-none border-3 border-black object-cover shrink-0 bg-white"
                    />
                    <div className="min-w-0">
                      <div className="text-[0.6rem] font-black uppercase tracking-widest opacity-75">
                        2026 GitWrap
                      </div>
                      <div className="text-base font-black uppercase truncate flex items-center gap-1">
                        @{wrapData.user.login}
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      </div>
                      <div className="text-xs font-extrabold mt-0.5">
                        {wrapData.stats.developerVibe}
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
