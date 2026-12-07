"use client";

import React, { useMemo, useState } from "react";
import { X, Download, ExternalLink, Sparkles, GitCommit, Star, Code2, FolderGit2 } from "lucide-react";

export interface GitWrapPosterData {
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
    totalContributions?: number;
    contributionGrid?: number[];
    developerVibe: string;
  };
}

const GREEN_LEVELS = [
  "#161b22", // 0 - empty
  "#0e4429", // 1 - low
  "#006d32", // 2 - medium
  "#26a641", // 3 - high
  "#39d353", // 4 - intense
];

function getFallbackGrid(login: string): number[] {
  const seed = login.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const grid: number[] = [];
  for (let i = 0; i < 182; i++) {
    const val = (seed * (i + 7) + i * 13) % 10;
    grid.push(val < 4 ? 0 : val < 6 ? 1 : val < 8 ? 2 : val < 9 ? 3 : 4);
  }
  return grid;
}

export default function GitWrapPosterModal({
  data,
  onClose,
}: {
  data: GitWrapPosterData;
  onClose: () => void;
}) {
  const [downloading, setDownloading] = useState(false);

  const grid = useMemo(() => {
    if (Array.isArray(data.stats.contributionGrid) && data.stats.contributionGrid.length > 0) {
      return data.stats.contributionGrid.slice(-182);
    }
    return getFallbackGrid(data.user.login);
  }, [data]);

  const totalCommits =
    data.stats.totalContributions ??
    Math.max(data.stats.recentPushes + data.user.public_repos * 3, 42);

  // Organize 182 days into 26 columns of 7 days (GitHub style)
  const weeks = useMemo(() => {
    const cols: number[][] = [];
    for (let w = 0; w < 26; w++) {
      cols.push(grid.slice(w * 7, w * 7 + 7));
    }
    return cols;
  }, [grid]);

  const handleDownloadPoster = async () => {
    setDownloading(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Background
      const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1350);
      bgGrad.addColorStop(0, "#090d16");
      bgGrad.addColorStop(1, "#0d1117");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1080, 1350);

      // Subtle dot pattern
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      for (let x = 32; x < 1080; x += 36) {
        for (let y = 32; y < 1350; y += 36) {
          ctx.beginPath();
          ctx.arc(x, y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Outer border card
      ctx.strokeStyle = "#39d353";
      ctx.lineWidth = 6;
      ctx.strokeRect(36, 36, 1008, 1278);

      // Top Header Pill: KERALA CODERS CAFE
      ctx.fillStyle = "#A5FFD6";
      ctx.fillRect(80, 84, 380, 52);
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 4;
      ctx.strokeRect(80, 84, 380, 52);

      ctx.fillStyle = "#000000";
      ctx.font = "900 22px sans-serif";
      ctx.fillText("KERALA CODERS CAFE", 104, 118);

      // Year Tag
      ctx.fillStyle = "#FFE66D";
      ctx.fillRect(760, 84, 240, 52);
      ctx.strokeRect(760, 84, 240, 52);
      ctx.fillStyle = "#000000";
      ctx.font = "900 22px sans-serif";
      ctx.fillText("GITWRAP 2026", 798, 118);

      // Load Avatar with CORS
      try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject();
          img.src = data.user.avatar_url;
        });

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(80, 185, 190, 190, 32);
        ctx.clip();
        ctx.drawImage(img, 80, 185, 190, 190);
        ctx.restore();

        ctx.strokeStyle = "#39d353";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.roundRect(80, 185, 190, 190, 32);
        ctx.stroke();
      } catch {
        ctx.fillStyle = "#161b22";
        ctx.fillRect(80, 185, 190, 190);
      }

      // Name & Username
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 52px sans-serif";
      ctx.fillText(data.user.name.slice(0, 18), 305, 250);

      ctx.fillStyle = "#39d353";
      ctx.font = "800 32px sans-serif";
      ctx.fillText(`@${data.user.login}`, 305, 300);

      // Vibe pill
      ctx.fillStyle = "#161b22";
      ctx.fillRect(305, 325, 360, 48);
      ctx.strokeStyle = "#39d353";
      ctx.lineWidth = 2;
      ctx.strokeRect(305, 325, 360, 48);
      ctx.fillStyle = "#FFE66D";
      ctx.font = "800 24px sans-serif";
      ctx.fillText(data.stats.developerVibe, 325, 357);

      // Contribution Heatmap Box
      ctx.fillStyle = "#0d1117";
      ctx.fillRect(80, 430, 920, 340);
      ctx.strokeStyle = "rgba(57, 211, 83, 0.45)";
      ctx.lineWidth = 3;
      ctx.strokeRect(80, 430, 920, 340);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 26px sans-serif";
      ctx.fillText(`${totalCommits.toLocaleString()} CONTRIBUTIONS IN 2026`, 112, 484);

      // Draw 26x7 Green Blocks
      const cellSize = 27;
      const gap = 6;
      const startX = 112;
      const startY = 516;
      for (let w = 0; w < 26; w++) {
        for (let d = 0; d < 7; d++) {
          const level = grid[w * 7 + d] ?? 0;
          ctx.fillStyle = GREEN_LEVELS[level] || GREEN_LEVELS[0];
          ctx.beginPath();
          ctx.roundRect(
            startX + w * (cellSize + gap),
            startY + d * (cellSize + gap),
            cellSize,
            cellSize,
            5
          );
          ctx.fill();
        }
      }

      // 4 Stat Boxes
      const statCards = [
        { label: "COMMITS / YEAR", value: totalCommits.toLocaleString(), bg: "#39d353" },
        { label: "TOTAL STARS", value: `${data.stats.totalStars} ★`, bg: "#FFE66D" },
        { label: "PUBLIC REPOS", value: `${data.user.public_repos}`, bg: "#A5FFD6" },
        { label: "TOP LANGUAGE", value: data.stats.topLanguage.slice(0, 12), bg: "#C8B6FF" },
      ];

      statCards.forEach((sc, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = 80 + col * 475;
        const y = 815 + row * 185;
        ctx.fillStyle = sc.bg;
        ctx.fillRect(x, y, 445, 155);
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 5;
        ctx.strokeRect(x, y, 445, 155);

        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.font = "900 20px sans-serif";
        ctx.fillText(sc.label, x + 28, y + 52);

        ctx.fillStyle = "#000000";
        ctx.font = "900 48px sans-serif";
        ctx.fillText(sc.value, x + 28, y + 118);
      });

      // Footer
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 22px sans-serif";
      ctx.fillText(
        `Joined GitHub in ${data.user.memberSince}  •  ${data.user.followers} Followers  •  keralacoderscafe.in`,
        80,
        1265
      );

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `kcc-gitwrap-2026-${data.user.login}.png`;
      a.click();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-[560px] bg-[#090d16] border-4 border-[#39d353] shadow-[0_0_40px_rgba(57,211,83,0.25)] p-5 sm:p-7 text-white my-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Poster"
          className="absolute top-3 right-3 p-2 bg-[#161b22] border border-white/20 text-white hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top Branding */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pr-10">
          <span className="border-2 border-black bg-kcc-green text-black px-3 py-1 text-[11px] font-black uppercase tracking-widest">
            Kerala Coders Cafe
          </span>
          <span className="border-2 border-black bg-kcc-gold text-black px-3 py-1 text-[11px] font-black uppercase tracking-widest flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            GitWrap 2026
          </span>
        </div>

        {/* User Profile Row */}
        <div className="flex items-center gap-4 mb-5">
          <div className="w-20 h-20 rounded-[22px] border-4 border-[#39d353] overflow-hidden shrink-0 bg-[#161b22]">
            <img
              src={data.user.avatar_url}
              alt={data.user.login}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white truncate">
              {data.user.name}
            </h3>
            <p className="text-sm font-bold text-[#39d353]">@{data.user.login}</p>
            <span className="mt-1.5 inline-block rounded-full bg-[#161b22] border border-[#39d353]/40 px-3 py-0.5 text-xs font-bold text-kcc-gold">
              {data.stats.developerVibe}
            </span>
          </div>
        </div>

        {/* GitHub Green Contribution Blocks */}
        <div className="bg-[#0d1117] border border-[#39d353]/40 rounded-xl p-3.5 sm:p-4 mb-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5">
              <GitCommit className="w-4 h-4 text-[#39d353]" />
              {totalCommits.toLocaleString()} Contributions
            </span>
            <div className="flex items-center gap-1 text-[10px] text-slate-400">
              <span>Less</span>
              {GREEN_LEVELS.map((color, i) => (
                <span
                  key={i}
                  className="w-2.5 h-2.5 rounded-[2px]"
                  style={{ backgroundColor: color }}
                />
              ))}
              <span>More</span>
            </div>
          </div>

          <div className="grid grid-flow-col auto-cols-fr gap-[3px] overflow-hidden">
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                {week.map((level, dIdx) => (
                  <div
                    key={dIdx}
                    className="aspect-square w-full rounded-[2px]"
                    style={{ backgroundColor: GREEN_LEVELS[level] || GREEN_LEVELS[0] }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* 4 Key Stat Cards */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-[#39d353] text-black border-2 border-black p-3 shadow-[3px_3px_0px_0px_rgba(255,255,255,0.2)]">
            <div className="text-[10px] font-black uppercase tracking-wider opacity-75 flex items-center gap-1">
              <GitCommit className="w-3 h-3" /> Commits
            </div>
            <div className="text-xl font-black mt-0.5">{totalCommits.toLocaleString()}</div>
          </div>

          <div className="bg-kcc-gold text-black border-2 border-black p-3 shadow-[3px_3px_0px_0px_rgba(255,255,255,0.2)]">
            <div className="text-[10px] font-black uppercase tracking-wider opacity-75 flex items-center gap-1">
              <Star className="w-3 h-3" /> Stars Earned
            </div>
            <div className="text-xl font-black mt-0.5">{data.stats.totalStars} ★</div>
          </div>

          <div className="bg-kcc-green text-black border-2 border-black p-3 shadow-[3px_3px_0px_0px_rgba(255,255,255,0.2)]">
            <div className="text-[10px] font-black uppercase tracking-wider opacity-75 flex items-center gap-1">
              <FolderGit2 className="w-3 h-3" /> Public Repos
            </div>
            <div className="text-xl font-black mt-0.5">{data.user.public_repos}</div>
          </div>

          <div className="bg-[#C8B6FF] text-black border-2 border-black p-3 shadow-[3px_3px_0px_0px_rgba(255,255,255,0.2)]">
            <div className="text-[10px] font-black uppercase tracking-wider opacity-75 flex items-center gap-1">
              <Code2 className="w-3 h-3" /> Top Language
            </div>
            <div className="text-xl font-black mt-0.5 truncate">{data.stats.topLanguage}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleDownloadPoster}
            disabled={downloading}
            className="flex-1 inline-flex items-center justify-center gap-2 border-2 border-black bg-[#39d353] hover:bg-[#2fc048] text-black px-5 py-3 text-xs sm:text-sm font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_rgba(255,255,255,0.25)] cursor-pointer transition-all"
          >
            <Download className="w-4 h-4 stroke-[2.5]" />
            {downloading ? "Generating PNG..." : "Download KCC Poster"}
          </button>

          <a
            href={data.user.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 border-2 border-white/25 bg-[#161b22] hover:bg-white/10 text-white px-4 py-3 text-xs sm:text-sm font-black uppercase tracking-wider no-underline transition-colors"
          >
            GitHub
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
