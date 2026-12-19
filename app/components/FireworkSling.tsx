"use client";

import React, { useCallback, useEffect, useRef } from "react";
import SlingButton from "./SlingButton";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  size: number;
  decay: number;
}

const COLORS = ["#FFE66D", "#A5FFD6", "#FF6B6B", "#38bdf8", "#c4b5fd", "#39d353", "#ffffff"];

export default function FireworkSling() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparksRef = useRef<Spark[]>([]);
  const rafRef = useRef<number | null>(null);

  const renderLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      rafRef.current = null;
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      rafRef.current = null;
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const next: Spark[] = [];
    for (const s of sparksRef.current) {
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.08; // gentle gravity
      s.vx *= 0.985;
      s.vy *= 0.985;
      s.alpha -= s.decay;

      if (s.alpha > 0.02) {
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        next.push(s);
      }
    }
    ctx.globalAlpha = 1;
    sparksRef.current = next;

    if (next.length > 0) {
      rafRef.current = requestAnimationFrame(renderLoop);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      rafRef.current = null;
    }
  }, []);

  const launchFireworks = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Spawn 3 clean celebratory firework bursts across the upper/mid viewport
    const bursts = [
      { x: canvas.width * (0.25 + Math.random() * 0.15), y: canvas.height * (0.22 + Math.random() * 0.15) },
      { x: canvas.width * (0.5 + Math.random() * 0.15), y: canvas.height * (0.18 + Math.random() * 0.15) },
      { x: canvas.width * (0.72 + Math.random() * 0.15), y: canvas.height * (0.25 + Math.random() * 0.15) },
    ];

    bursts.forEach((b, bIdx) => {
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const secondColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      const count = 42;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 2.2 + Math.random() * 4.8 + bIdx * 0.4;
        sparksRef.current.push({
          x: b.x,
          y: b.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 2 === 0 ? color : secondColor,
          alpha: 1,
          size: 1.8 + Math.random() * 2.2,
          decay: 0.013 + Math.random() * 0.012,
        });
      }
    });

    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(renderLoop);
    }
  }, [renderLoop]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[9998]"
        aria-hidden="true"
      />
      <div className="fixed bottom-6 left-6 z-40 flex items-center gap-3 select-none">
        <SlingButton
          onSend={launchFireworks}
          padColor="#FFE66D"
          iconColor="#090d16"
          accentColor="#A5FFD6"
          wellColor="#18181b"
          bandColor="#52525b"
          size={52}
          strokeWidth={3.5}
          armAt={42}
          maxPull={140}
          launchSpeed={3000}
          recoil={0.22}
          flight={130}
          particles={40}
          spread={90}
          axis="any"
          tapSends
          ariaLabel="Pull and release to launch fireworks"
        >
          <span className="text-lg leading-none">🎆</span>
        </SlingButton>
      </div>
    </>
  );
}
