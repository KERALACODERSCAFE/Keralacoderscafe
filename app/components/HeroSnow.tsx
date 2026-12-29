"use client";

import React from "react";

const FLAKES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${((i * 19 + 7) % 96) + 2}%`,
  size: 3 + (i % 3),
  duration: 9 + (i % 6) * 1.6,
  delay: -(i * 1.3),
  opacity: 0.45 + (i % 4) * 0.12,
}));

export default function HeroSnow({ isActive }: { isActive: boolean }) {
  if (!isActive) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      <style>{`
        @keyframes heroSnowFall {
          0% {
            transform: translate3d(0, -20px, 0);
          }
          50% {
            transform: translate3d(24px, 50vh, 0);
          }
          100% {
            transform: translate3d(-12px, 105vh, 0);
          }
        }
        .hero-snow-flake {
          position: absolute;
          top: 0;
          border-radius: 9999px;
          background-color: #ffffff;
          will-change: transform;
          animation: heroSnowFall linear infinite;
        }
      `}</style>
      {FLAKES.map((f) => (
        <span
          key={f.id}
          className="hero-snow-flake"
          style={{
            left: f.left,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
