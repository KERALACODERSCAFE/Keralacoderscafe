"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";

export default function HeroSnow({ isActive }: { isActive: boolean }) {
  const snowContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const warp = snowContainerRef.current;
    if (!warp) return;

    warp.innerHTML = "";
    if (!isActive) return;

    const ctx = gsap.context(() => {
      gsap.set(warp, { perspective: 600 });
      const total = 40;
      const w = warp.clientWidth || window.innerWidth;
      const h = warp.clientHeight || window.innerHeight;

      const random = (min: number, max: number) => min + Math.random() * (max - min);

      for (let i = 0; i < total; i++) {
        const dot = document.createElement("div");
        dot.className = "hero-snow-dot";
        const size = random(3, 6);
        gsap.set(dot, {
          width: size,
          height: size,
          x: random(0, w),
          y: random(-200, -50),
          z: random(-200, 200),
          opacity: random(0.4, 0.95),
        });
        warp.appendChild(dot);

        gsap.to(dot, {
          duration: random(6, 15),
          y: h + 100,
          ease: "none",
          repeat: -1,
          delay: random(-15, 0),
        });
        gsap.to(dot, {
          duration: random(4, 8),
          x: "+=100",
          rotationZ: random(0, 180),
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
        gsap.to(dot, {
          duration: random(2, 8),
          rotationX: random(0, 360),
          rotationY: random(0, 360),
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: random(-5, 0),
        });
      }
    }, snowContainerRef);

    return () => {
      ctx.revert();
      if (warp) warp.innerHTML = "";
    };
  }, [isActive]);

  return (
    <div
      className={`pointer-events-none absolute inset-0 z-20 overflow-hidden transition-opacity duration-500 ${
        isActive ? "opacity-100" : "opacity-0"
      }`}
    >
      <style>{`
        .hero-snow-dot {
          position: absolute;
          background-color: #ffffff;
          box-shadow: 0 0 6px rgba(255, 255, 255, 0.75);
          border-radius: 50%;
          pointer-events: none;
        }
      `}</style>
      <div ref={snowContainerRef} className="absolute inset-0" />
    </div>
  );
}
