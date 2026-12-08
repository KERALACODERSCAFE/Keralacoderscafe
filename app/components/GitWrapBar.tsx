"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Github, Sparkles, Loader2, Trophy, Users, Eye } from "lucide-react";
import GitWrapPosterModal, { GitWrapPosterData } from "./GitWrapPosterModal";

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

const FRAME_COLORS = [
  "border-[#22c55e]", // Green
  "border-[#334155]", // Dark Slate
  "border-[#f472b6]", // Pink
  "border-[#c4b5fd]", // Lavender
  "border-[#FFE66D]", // Gold
];

const CARD_TILTS = [
  "-rotate-3",
  "rotate-3",
  "-rotate-2",
  "rotate-2",
];

export default function GitWrapBar({ isHeroDark }: { isHeroDark: boolean }) {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wrapList, setWrapList] = useState<GitWrapPosterData[]>([]);
  const [visitorsCount, setVisitorsCount] = useState<number | null>(null);
  const [activePoster, setActivePoster] = useState<GitWrapPosterData | null>(null);

  // Load & poll real-time wrapped users + visitor count from Redis
  useEffect(() => {
    let shouldTrack = false;
    try {
      if (!sessionStorage.getItem("kcc_gitwrap_visited")) {
        shouldTrack = true;
        sessionStorage.setItem("kcc_gitwrap_visited", "1");
      }
    } catch {
      // ignore storage errors
    }

    const syncLiveStats = (track: boolean) => {
      if (document.visibilityState === "hidden") return;
      fetch(`/api/gitwrap${track ? "?track=1" : ""}`, { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!data) return;
          if (Array.isArray(data.entries)) {
            setWrapList(data.entries);
          }
          if (typeof data.visitors === "number") {
            setVisitorsCount(data.visitors);
          }
        })
        .catch(() => {
          // fail silently
        });
    };

    syncLiveStats(shouldTrack);

    const interval = setInterval(() => {
      syncLiveStats(false);
    }, 5000);

    return () => clearInterval(interval);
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
      setActivePoster(existing);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/gitwrap?username=${encodeURIComponent(clean)}`);
      const data: { entry?: GitWrapPosterData; entries?: GitWrapPosterData[]; error?: string } =
        await res.json();

      if (!res.ok) {
        if (res.status === 409 && data.entry) {
          setActivePoster(data.entry);
        }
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
      if (data.entry) {
        setActivePoster(data.entry);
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

  // Top contributor sorted by commits
  const topContributor = useMemo(() => {
    if (wrapList.length === 0) return null;
    return [...wrapList].sort((a, b) => {
      const aScore = a.stats.totalContributions ?? a.stats.recentPushes + a.user.public_repos * 3;
      const bScore = b.stats.totalContributions ?? b.stats.recentPushes + b.user.public_repos * 3;
      return bScore - aScore;
    })[0];
  }, [wrapList]);

  // Repeat list enough times per marquee half so the loop is always seamless across full screen width
  const repeatCount = wrapList.length > 0 ? Math.max(1, Math.ceil(8 / wrapList.length)) : 0;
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
          animation: gitwrapMarquee 28s linear infinite;
        }
        .gitwrap-track:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* GitWrap Input Bar */}
      <div className="mx-auto max-w-[1280px]">
        <div
          className={`flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-3 p-3 sm:px-5 sm:py-3 transition-colors duration-300 ${
            isHeroDark
              ? "border-white/25 bg-[#111827] text-white shadow-[5px_5px_0px_0px_rgba(255,255,255,0.2)]"
              : "border-black bg-white text-black shadow-[5px_5px_0px_0px_rgba(0,0,0,1)]"
          }`}
        >
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 border-2 border-black bg-kcc-gold text-black px-2.5 py-1 text-[0.65rem] font-black uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              GitWrap 2026
            </span>
            <span className="inline-flex items-center gap-1 border-2 border-black bg-[#C8B6FF] text-black px-2 py-1 text-[0.65rem] font-black uppercase tracking-wider">
              <Users className="w-3 h-3" />
              {wrapList.length} Wrapped
            </span>
            {visitorsCount !== null && (
              <span className="inline-flex items-center gap-1.5 border-2 border-black bg-white text-black px-2 py-1 text-[0.65rem] font-black uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
                <Eye className="w-3 h-3" />
                {visitorsCount.toLocaleString()} Visitors
              </span>
            )}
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

            {topContributor && (
              <button
                type="button"
                onClick={() => setActivePoster(topContributor)}
                title={`Top #1: @${topContributor.user.login}`}
                className="inline-flex items-center gap-1.5 border-2 border-black bg-kcc-gold text-black px-3 py-2 text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-1px] hover:translate-y-[-1px] cursor-pointer transition-all shrink-0"
              >
                <Trophy className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Top: @{topContributor.user.login}</span>
                <span className="sm:hidden">#1</span>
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

      {/* Full-Width Edge-to-Edge Squircle Marquee */}
      {marqueeCards.length > 0 && (
        <div className="mt-5 w-screen relative left-1/2 -translate-x-1/2 overflow-hidden py-4">
          <div className="gitwrap-track gap-3 sm:gap-5 items-center">
            {[0, 1].map((dupIndex) => (
              <div key={dupIndex} className="flex items-center gap-3 sm:gap-5 shrink-0 pr-3 sm:pr-5">
                {marqueeCards.map((item, cardIdx) => {
                  const borderColor = FRAME_COLORS[cardIdx % FRAME_COLORS.length];
                  const tiltClass = CARD_TILTS[cardIdx % CARD_TILTS.length];

                  return (
                    <button
                      key={`${dupIndex}-${item.user.login}-${cardIdx}`}
                      type="button"
                      onClick={() => setActivePoster(item)}
                      title={`View ${item.user.name}'s KCC GitWrap Poster`}
                      className={`group flex flex-col items-center shrink-0 cursor-pointer bg-transparent border-0 p-0 transition-transform duration-300 hover:rotate-0 hover:scale-105 ${tiltClass}`}
                    >
                      {/* Squircle Avatar Frame */}
                      <div
                        className={`w-[104px] h-[104px] sm:w-28 sm:h-28 rounded-[24px] sm:rounded-[28px] border-[5px] sm:border-[6px] ${borderColor} bg-[#18181b] overflow-hidden shadow-[0_10px_24px_rgba(0,0,0,0.45)]`}
                      >
                        <img
                          src={item.user.avatar_url}
                          alt={item.user.login}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Pill Badge Underneath */}
                      <div className="-mt-3 relative z-10 inline-flex items-center gap-1 rounded-full bg-[#12151a] border border-white/15 px-2.5 py-0.5 sm:px-3.5 sm:py-1 text-[10px] sm:text-xs font-bold text-white shadow-[0_6px_16px_rgba(0,0,0,0.5)] whitespace-nowrap max-w-[126px] sm:max-w-none truncate">
                        <span className="text-white/90 text-[10px] sm:text-[11px] shrink-0">✦</span>
                        <span className="shrink-0">2026</span>
                        <span className="text-white/40 shrink-0">·</span>
                        <span className="text-white/95 truncate">@{item.user.login}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Kerala Coders Cafe GitWrap Poster Modal */}
      {activePoster && (
        <GitWrapPosterModal
          data={activePoster}
          allUsers={wrapList}
          onSelectUser={(user) => setActivePoster(user)}
          onClose={() => setActivePoster(null)}
        />
      )}
    </div>
  );
}
