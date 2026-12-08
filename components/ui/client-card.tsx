"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

const GRADIENTS = {
  green: { from: "#22c55e", to: "#4ade80" },
  blue: { from: "#dbeafe", to: "#3b82f6" },
  orange: { from: "#ffedd5", to: "#f97316" },
  primary: { from: "#6366f1", to: "#818cf8" },
} as const;

export type GradientVariant = keyof typeof GRADIENTS;

export function CircularProgress({
  value,
  size = 28,
  strokeWidth = 3,
  id,
  variant = "primary",
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  id: string;
  variant?: GradientVariant;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (Math.min(Math.max(value, 0), 100) / 100) * circumference;
  const colors = GRADIENTS[variant];

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        className="h-full w-full -rotate-90 transform"
        viewBox={`0 0 ${size} ${size}`}
      >
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.from} />
            <stop offset="100%" stopColor={colors.to} />
          </linearGradient>
        </defs>
        <circle
          className="text-white/10"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className="transition-all duration-1000 ease-in-out"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke={`url(#${id})`}
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
          style={{ filter: `drop-shadow(0 0 2px ${colors.from}40)` }}
        />
      </svg>
    </div>
  );
}

export interface ClientCardProfileItem {
  id: string;
  image: string;
  label?: string;
  rank?: number;
  commits?: number;
  stars?: number;
}

interface ClientCardProps {
  name?: string;
  subtitle?: string;
  rankBadge?: string;
  image?: string;
  profiles?: ClientCardProfileItem[];
  onSelectProfile?: (id: string) => void;
  children?: React.ReactNode;
  ring1Label?: string;
  ring1ValueText?: string;
  ring1Percentage?: number;
  ring1Variant?: GradientVariant;
  ring2Label?: string;
  ring2ValueText?: string;
  ring2Percentage?: number;
  ring2Variant?: GradientVariant;
  className?: string;
}

export function ClientCard({
  name = "GitHub Developer",
  subtitle = "@developer",
  rankBadge,
  image = "",
  profiles = [],
  onSelectProfile,
  children,
  ring1Label = "Commits",
  ring1ValueText = "0",
  ring1Percentage = 75,
  ring1Variant = "green",
  ring2Label = "Stars",
  ring2ValueText = "0 ★",
  ring2Percentage = 60,
  ring2Variant = "orange",
  className,
}: ClientCardProps) {
  const idPrefix = React.useId().replace(/:/g, "");
  const [isExpanded, setIsExpanded] = React.useState(false);

  return (
    <div className="relative grid grid-cols-[4rem_minmax(0,1fr)] grid-rows-1 items-stretch gap-2.5 overflow-hidden">
      {/* Morphing Avatar Stack Sidebar */}
      <div className="relative w-16">
        {isExpanded ? (
          <div className="invisible flex w-full flex-col gap-1.5 p-1" aria-hidden>
            {Array.from({ length: 4 }, (_, idx) => (
              <div key={idx} className="aspect-square w-14" />
            ))}
          </div>
        ) : (
          <motion.div
            key="sidebar"
            layoutId={`wrapper-${idPrefix}`}
            className="z-10 flex w-full flex-col gap-1.5 bg-[#111827] border border-white/15 p-1 shadow-sm"
            style={{ borderRadius: "14.4px" }}
            transition={{ type: "spring", stiffness: 350, damping: 35 }}
          >
            {profiles.slice(0, 3).map((p, idx) => (
              <motion.button
                type="button"
                key={p.id || idx}
                layoutId={`profile-${idPrefix}-${idx}`}
                onClick={() => onSelectProfile?.(p.id)}
                title={`#${p.rank ?? idx + 1} ${p.label || ""}`}
                className="relative aspect-square w-14 shrink-0 overflow-hidden cursor-pointer border-0 p-0 bg-transparent"
                style={{ borderRadius: "12px" }}
                transition={{ type: "spring", stiffness: 350, damping: 35 }}
              >
                <motion.img
                  layout
                  src={p.image}
                  alt={p.label || ""}
                  className="h-full w-full object-cover"
                />
                <span
                  className={`absolute top-0.5 left-0.5 px-1 rounded text-[9px] font-black leading-tight border border-black ${
                    idx === 0
                      ? "bg-kcc-gold text-black"
                      : idx === 1
                      ? "bg-slate-200 text-black"
                      : "bg-amber-600 text-white"
                  }`}
                >
                  #{p.rank ?? idx + 1}
                </span>
              </motion.button>
            ))}
            {profiles.length > 3 && (
              <motion.button
                type="button"
                layoutId={`counter-${idPrefix}`}
                className="flex aspect-square w-full shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#1f2937] text-sm font-bold text-slate-200 hover:bg-[#374151] transition-colors"
                onClick={(event) => {
                  event.stopPropagation();
                  setIsExpanded(true);
                }}
                transition={{ type: "spring", stiffness: 350, damping: 35 }}
              >
                +{profiles.length - 3}
              </motion.button>
            )}
          </motion.div>
        )}
      </div>

      {/* Expanded Avatar Grid */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            key="expanded"
            layoutId={`wrapper-${idPrefix}`}
            className="absolute inset-0 z-30 flex h-full flex-col gap-3 overflow-hidden bg-[#111827] border border-white/15 p-3"
            style={{ borderRadius: "14.4px" }}
            transition={{ type: "spring", stiffness: 350, damping: 35 }}
            onClick={() => setIsExpanded(false)}
          >
            <motion.div
              layout="position"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center justify-between gap-2"
            >
              <motion.button
                type="button"
                layout="position"
                onClick={() => setIsExpanded(false)}
                className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors hover:text-white"
              >
                <ArrowLeft className="size-3.5" />
                Go Back
              </motion.button>
              <span className="text-[11px] font-black uppercase tracking-wider text-kcc-gold">
                🏆 GitWrap Leaderboard ({profiles.length})
              </span>
            </motion.div>

            <div className="flex flex-col gap-1.5 overflow-y-auto pr-1">
              {profiles.map((p, idx) => {
                const rank = p.rank ?? idx + 1;
                return (
                  <motion.button
                    type="button"
                    key={p.id || idx}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectProfile?.(p.id);
                      setIsExpanded(false);
                    }}
                    className={cn(
                      "flex items-center justify-between gap-3 w-full rounded-xl px-2.5 py-2 text-left cursor-pointer border transition-colors",
                      rank === 1
                        ? "bg-kcc-gold/15 border-kcc-gold/60 hover:bg-kcc-gold/25"
                        : "bg-white/[0.03] border-white/10 hover:bg-white/10"
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={cn(
                          "w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 border border-black",
                          rank === 1
                            ? "bg-kcc-gold text-black"
                            : rank === 2
                            ? "bg-slate-200 text-black"
                            : rank === 3
                            ? "bg-amber-600 text-white"
                            : "bg-[#1f2937] text-slate-300 border-white/15"
                        )}
                      >
                        {rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : `#${rank}`}
                      </span>

                      <motion.div
                        layoutId={`profile-${idPrefix}-${idx}`}
                        className="w-9 h-9 shrink-0 overflow-hidden border border-white/15"
                        style={{ borderRadius: "10px" }}
                        transition={{ type: "spring", stiffness: 350, damping: 35 }}
                      >
                        <motion.img
                          layout
                          src={p.image}
                          alt={p.label || ""}
                          className="h-full w-full object-cover"
                        />
                      </motion.div>

                      <div className="min-w-0">
                        <div className="text-xs font-black text-white truncate">
                          {p.label || `@${p.id}`}
                        </div>
                        {rank === 1 && (
                          <div className="text-[10px] font-bold text-kcc-gold uppercase tracking-wider">
                            Top Contributor
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 text-right">
                      <span className="text-xs font-black text-[#39d353]">
                        {(p.commits ?? 0).toLocaleString()} commits
                      </span>
                      {typeof p.stars === "number" && (
                        <span className="text-[11px] font-bold text-kcc-gold hidden sm:inline">
                          {p.stars}★
                        </span>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Card */}
      <div
        className={cn(
          "group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl bg-[#111827] border border-white/15 transition-[box-shadow] duration-150 ease-out",
          isExpanded ? "shadow-none" : "shadow-lg",
          className
        )}
      >
        <div className="space-y-3 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#39d353]/50 bg-[#1f2937]">
                {image ? (
                  <img
                    src={image}
                    alt={name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs font-medium text-slate-300">
                    {name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="truncate text-sm sm:text-base font-black tracking-tight text-white">
                    {name}
                  </h3>
                  {rankBadge && (
                    <span className="shrink-0 rounded-full bg-kcc-gold text-black px-2 py-0.5 text-[10px] font-black uppercase tracking-wider">
                      {rankBadge}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-[#39d353]">
                  <MapPin className="size-3 shrink-0" />
                  <span className="truncate">{subtitle}</span>
                </div>
              </div>
            </div>
          </div>

          {children}
        </div>

        <div className="mt-1 flex items-center gap-3 bg-white/[0.04] border-t border-white/10 p-3.5">
          <div className="flex flex-1 items-center justify-center gap-2.5">
            <CircularProgress
              id={`ring1-${idPrefix}`}
              value={ring1Percentage}
              variant={ring1Variant}
              size={34}
            />
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] leading-none text-slate-400">
                {ring1Label}
              </span>
              <span className="text-sm font-black text-white">
                {ring1ValueText}
              </span>
            </div>
          </div>
          <div className="h-8 w-px bg-white/15" />
          <div className="ml-0.5 flex flex-1 items-center justify-start gap-2.5">
            <CircularProgress
              id={`ring2-${idPrefix}`}
              value={ring2Percentage}
              variant={ring2Variant}
              size={34}
            />
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] leading-none text-slate-400">
                {ring2Label}
              </span>
              <span className="text-sm font-black text-white">
                {ring2ValueText}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
