"use client";

import React from "react";

export default function AnimatedStarBg({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none select-none ${className}`} aria-hidden="true">
      <style>{`
        .kcc-star__stroke {
          --dur: 2s;
          animation: kccStarStroke1 var(--dur) linear infinite;
        }
        .kcc-star__stroke--2 {
          animation-name: kccStarStroke2;
          animation-delay: calc(var(--dur) / -2);
        }
        .kcc-star__stroke--3 {
          animation-name: kccStarStroke3;
          animation-direction: reverse;
        }
        .kcc-star__stroke--4 {
          animation-name: kccStarStroke4;
          animation-delay: calc(var(--dur) / -2);
          animation-direction: reverse;
        }
        @keyframes kccStarStroke1 {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: 124; }
        }
        @keyframes kccStarStroke2 {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: 248; }
        }
        @keyframes kccStarStroke3 {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: 372; }
        }
        @keyframes kccStarStroke4 {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: 496; }
        }
      `}</style>
      <svg className="w-full h-full" width="128" height="128" viewBox="0 0 128 128">
        <defs>
          <filter id="kcc-star-glow">
            <feGaussianBlur result="coloredBlur" stdDeviation="1.5" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="kcc-star-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#000" />
            <stop offset="100%" stopColor="#fff" />
          </linearGradient>
          <mask id="kcc-star-mask">
            <rect x="0" y="0" width="128" height="128" fill="url(#kcc-star-grad)" />
          </mask>
        </defs>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
          <g stroke="hsla(223,90%,50%,0.2)">
            <polygon points="64 49 66.322 58.992 71.071 56.929 69.008 61.678 79 64 69.008 66.322 71.071 71.071 66.322 69.008 64 79 61.678 69.008 56.929 71.071 58.992 66.322 49 64 58.992 61.678 56.929 56.929 61.678 58.992 64 49" />
            <polygon points="64 34 68.644 53.983 78.142 49.858 74.017 59.356 94 64 74.017 68.644 78.142 78.142 68.644 74.017 64 94 59.356 74.017 49.858 78.142 53.983 68.644 34 64 53.983 59.356 49.858 49.858 59.356 53.983 64 34" />
            <polygon points="64 19 70.966 48.975 85.213 42.787 79.025 57.034 109 64 79.025 70.966 85.213 85.213 70.966 79.025 64 109 57.034 79.025 42.787 85.213 48.975 70.966 19 64 48.975 57.034 42.787 42.787 57.034 48.975 64 19" />
            <polygon points="64 4 73.287 43.966 92.284 35.716 84.034 54.713 124 64 84.034 73.287 92.284 92.284 73.287 84.034 64 124 54.713 84.034 35.716 92.284 43.966 73.287 4 64 43.966 54.713 35.716 35.716 54.713 43.966 64 4" />
          </g>
          <g filter="url(#kcc-star-glow)">
            <g stroke="hsl(223,90%,50%)">
              <polygon
                className="kcc-star__stroke"
                strokeDasharray="31 93"
                points="64 49 66.322 58.992 71.071 56.929 69.008 61.678 79 64 69.008 66.322 71.071 71.071 66.322 69.008 64 79 61.678 69.008 56.929 71.071 58.992 66.322 49 64 58.992 61.678 56.929 56.929 61.678 58.992 64 49"
              />
              <polygon
                className="kcc-star__stroke kcc-star__stroke--2"
                strokeDasharray="62 186"
                points="64 34 68.644 53.983 78.142 49.858 74.017 59.356 94 64 74.017 68.644 78.142 78.142 68.644 74.017 64 94 59.356 74.017 49.858 78.142 53.983 68.644 34 64 53.983 59.356 49.858 49.858 59.356 53.983 64 34"
              />
              <polygon
                className="kcc-star__stroke kcc-star__stroke--3"
                strokeDasharray="93 279"
                points="64 19 70.966 48.975 85.213 42.787 79.025 57.034 109 64 79.025 70.966 85.213 85.213 70.966 79.025 64 109 57.034 79.025 42.787 85.213 48.975 70.966 19 64 48.975 57.034 42.787 42.787 57.034 48.975 64 19"
              />
              <polygon
                className="kcc-star__stroke kcc-star__stroke--4"
                strokeDasharray="124 372"
                points="64 4 73.287 43.966 92.284 35.716 84.034 54.713 124 64 84.034 73.287 92.284 92.284 73.287 84.034 64 124 54.713 84.034 35.716 92.284 43.966 73.287 4 64 43.966 54.713 35.716 35.716 54.713 43.966 64 4"
              />
            </g>
            <g stroke="hsl(283,90%,50%)" mask="url(#kcc-star-mask)">
              <polygon
                className="kcc-star__stroke"
                strokeDasharray="31 93"
                points="64 49 66.322 58.992 71.071 56.929 69.008 61.678 79 64 69.008 66.322 71.071 71.071 66.322 69.008 64 79 61.678 69.008 56.929 71.071 58.992 66.322 49 64 58.992 61.678 56.929 56.929 61.678 58.992 64 49"
              />
              <polygon
                className="kcc-star__stroke kcc-star__stroke--2"
                strokeDasharray="62 186"
                points="64 34 68.644 53.983 78.142 49.858 74.017 59.356 94 64 74.017 68.644 78.142 78.142 68.644 74.017 64 94 59.356 74.017 49.858 78.142 53.983 68.644 34 64 53.983 59.356 49.858 49.858 59.356 53.983 64 34"
              />
              <polygon
                className="kcc-star__stroke kcc-star__stroke--3"
                strokeDasharray="93 279"
                points="64 19 70.966 48.975 85.213 42.787 79.025 57.034 109 64 79.025 70.966 85.213 85.213 70.966 79.025 64 109 57.034 79.025 42.787 85.213 48.975 70.966 19 64 48.975 57.034 42.787 42.787 57.034 48.975 64 19"
              />
              <polygon
                className="kcc-star__stroke kcc-star__stroke--4"
                strokeDasharray="124 372"
                points="64 4 73.287 43.966 92.284 35.716 84.034 54.713 124 64 84.034 73.287 92.284 92.284 73.287 84.034 64 124 54.713 84.034 35.716 92.284 43.966 73.287 4 64 43.966 54.713 35.716 35.716 54.713 43.966 64 4"
              />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
