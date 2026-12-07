"use client";

import React, { useRef, useState } from "react";

interface HeroPullRopeProps {
  isDark: boolean;
  onToggle: () => void;
}

export default function HeroPullRope({ isDark, onToggle }: HeroPullRopeProps) {
  const [pullY, setPullY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef<number | null>(null);
  const maxPullRef = useRef(0);

  const MAX_PULL = 56;
  const TRIGGER_THRESHOLD = 20;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    startYRef.current = e.clientY;
    maxPullRef.current = 0;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || startYRef.current === null) return;
    const delta = Math.max(0, Math.min(MAX_PULL, e.clientY - startYRef.current));
    if (delta > maxPullRef.current) {
      maxPullRef.current = delta;
    }
    setPullY(delta);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);

    if (maxPullRef.current >= TRIGGER_THRESHOLD || maxPullRef.current < 8) {
      onToggle();
    }

    startYRef.current = null;
    maxPullRef.current = 0;
    setPullY(0);
  };

  const ropeHeight = 72 + pullY;

  return (
    <div className="absolute top-0 right-5 sm:right-10 lg:right-16 z-40 select-none flex flex-col items-center">
      {/* Ceiling Anchor */}
      <div
        className={`w-6 h-3 rounded-b-md border-x-2 border-b-2 transition-colors duration-300 ${
          isDark
            ? "bg-slate-800 border-white/30"
            : "bg-black border-black"
        }`}
      />

      {/* Interactive Draggable / Clickable Rope Assembly */}
      <div
        role="button"
        tabIndex={0}
        aria-label={isDark ? "Pull Christmas star to switch to light mode" : "Pull Christmas star to switch to dark mode"}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle();
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="flex flex-col items-center cursor-grab active:cursor-grabbing touch-none group"
        style={{
          transition: isDragging ? "none" : "transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
      >
        {/* Rope Cord */}
        <svg
          width="14"
          height={ropeHeight}
          viewBox={`0 0 14 ${ropeHeight}`}
          className="overflow-visible"
          style={{
            transition: isDragging ? "none" : "height 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        >
          <line
            x1="7"
            y1="0"
            x2="7"
            y2={ropeHeight}
            stroke={isDark ? "#FFE66D" : "#1f2937"}
            strokeWidth="4"
            strokeDasharray="5 3"
            strokeLinecap="round"
          />
          <line
            x1="7"
            y1="0"
            x2="7"
            y2={ropeHeight}
            stroke={isDark ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.25)"}
            strokeWidth="1.5"
          />
        </svg>

        {/* Hanging Christmas Star */}
        <div
          className={`-mt-2 flex flex-col items-center transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6 ${
            isDragging ? "scale-105" : ""
          }`}
        >
          <svg
            width="48"
            height="48"
            viewBox="0 0 64 64"
            className="overflow-visible"
            style={{
              filter: isDark
                ? "drop-shadow(0 0 12px rgba(255, 230, 109, 0.9))"
                : "drop-shadow(3px 3px 0px rgba(0, 0, 0, 1))",
            }}
          >
            {/* Top Ring */}
            <circle
              cx="32"
              cy="6"
              r="3.5"
              fill={isDark ? "#FFE66D" : "#FFFFFF"}
              stroke="#000000"
              strokeWidth="2.5"
            />
            {/* 5-Point Christmas Star */}
            <polygon
              points="32,8 38.8,22.2 54.4,24.4 43,35.3 45.8,50.8 32,43.4 18.2,50.8 21,35.3 9.6,24.4 25.2,22.2"
              fill={isDark ? "#FFE66D" : "#FFD100"}
              stroke="#000000"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Inner Festive Sparkle */}
            <polygon
              points="32,18 34.5,25.5 42,26.5 36.5,31.5 38,39 32,35.2 26,39 27.5,31.5 22,26.5 29.5,25.5"
              fill={isDark ? "#FFFFFF" : "#FFFBEB"}
              opacity={isDark ? "0.95" : "0.75"}
            />
          </svg>

          {/* Hint Badge */}
          <span
            className={`mt-1.5 px-2 py-0.5 text-[0.55rem] font-black uppercase tracking-widest border-2 whitespace-nowrap transition-all ${
              isDark
                ? "bg-kcc-gold text-black border-black shadow-[2px_2px_0px_0px_rgba(255,255,255,0.25)]"
                : "bg-black text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] animate-pulse"
            }`}
          >
            {isDragging ? "Release!" : isDark ? "Light" : "Pull ↕"}
          </span>
        </div>
      </div>
    </div>
  );
}
