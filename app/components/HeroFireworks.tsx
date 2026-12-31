"use client";

import React, { useEffect, useRef } from "react";

interface Rocket {
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  elapsed: number;
  duration: number;
  palette: [string, string];
  trailTimer: number;
  burstType: "peony" | "ring";
}

interface Spark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  decay: number;
  drag: number;
  gravity: number;
  width: number;
  glitter: boolean;
}

interface Flash {
  x: number;
  y: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
}

const PALETTES: [string, string][] = [
  ["#FFE66D", "#FFB703"], // gold
  ["#FF6B6B", "#F472B6"], // rose
  ["#00E5C9", "#38BDF8"], // aqua
  ["#A78BFA", "#C084FC"], // violet
  ["#FFF8E7", "#FDE68A"], // cream
];

const LIGHT_PALETTES: [string, string][] = [
  ["#D97706", "#F59E0B"], // rich gold
  ["#E11D48", "#EC4899"], // rich rose
  ["#0284C7", "#0D9488"], // rich aqua
  ["#7C3AED", "#9333EA"], // rich violet
  ["#059669", "#16A34A"], // emerald
];

const MAX_ROCKETS = 6;
const MAX_SPARKS = 720;
const MAX_DPR = 1.5;

function swapAndPop<T>(arr: T[], index: number) {
  const last = arr.length - 1;
  if (index !== last) {
    arr[index] = arr[last];
  }
  arr.pop();
}

export default function HeroFireworks({
  id = "heroFireworks",
  className = "",
  light = false,
}: {
  id?: string;
  className?: string;
  light?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const activePalettes = light ? LIGHT_PALETTES : PALETTES;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isVisible = true;
    let isInView = true;
    let rafId: number | null = null;
    let lastTime = performance.now();
    let nextAutoLaunchAt = performance.now() + 1000;

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const flashes: Flash[] = [];
    const timers: number[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = Math.max(1, w);
      height = Math.max(1, h);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const addSpark = (s: Spark) => {
      if (sparks.length >= MAX_SPARKS) {
        // Evict oldest-slot quickly via swap-and-pop
        swapAndPop(sparks, 0);
      }
      sparks.push(s);
    };

    const createBurst = (
      x: number,
      y: number,
      palette: [string, string],
      burstType: "peony" | "ring"
    ) => {
      flashes.push({
        x,
        y,
        radius: 34 + Math.random() * 18,
        color: palette[0],
        alpha: 0.7,
        decay: 0.045,
      });

      const count = burstType === "ring" ? 44 : 56;
      for (let i = 0; i < count; i++) {
        const angle =
          burstType === "ring"
            ? (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.06
            : Math.random() * Math.PI * 2;
        const speed =
          burstType === "ring"
            ? 3.2 + Math.random() * 0.7
            : 1.5 + Math.random() * 4.2;

        addSpark({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 2 === 0 ? palette[0] : palette[1],
          alpha: 1,
          decay: 0.013 + Math.random() * 0.012,
          drag: 0.965,
          gravity: 0.055,
          width: 1.6 + Math.random() * 1.1,
          glitter: false,
        });
      }

      // Lingering glitter sparks
      for (let i = 0; i < 14; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.7 + Math.random() * 2.1;
        addSpark({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: light ? "#D97706" : "#FFF8E7",
          alpha: 0.95,
          decay: 0.008 + Math.random() * 0.007,
          drag: 0.975,
          gravity: 0.035,
          width: 1.2,
          glitter: true,
        });
      }
    };

    const launchRocket = (force = false) => {
      if (!force && rockets.length >= MAX_ROCKETS) return;
      if (rockets.length >= MAX_ROCKETS) {
        swapAndPop(rockets, 0);
      }

      const startX = width * (0.15 + Math.random() * 0.7);
      const startY = height + 8;
      const targetX = startX + (Math.random() - 0.5) * Math.min(180, width * 0.2);
      const targetY = height * (0.16 + Math.random() * 0.36);
      const palette = activePalettes[Math.floor(Math.random() * activePalettes.length)];
      const burstType = Math.random() > 0.38 ? "peony" : "ring";

      rockets.push({
        x: startX,
        y: startY,
        startX,
        startY,
        targetX,
        targetY,
        elapsed: 0,
        duration: 520 + Math.random() * 260,
        palette,
        trailTimer: 0,
        burstType,
      });
    };

    const fireVolley = (count: number, staggerMs: number, directBurst = false) => {
      for (let i = 0; i < count; i++) {
        const t = window.setTimeout(() => {
          if (!isVisible || !isInView || motionQuery.matches) return;
          if (directBurst) {
            const bx = width * (0.2 + Math.random() * 0.6);
            const by = height * (0.18 + Math.random() * 0.34);
            const palette = activePalettes[Math.floor(Math.random() * activePalettes.length)];
            createBurst(bx, by, palette, i % 2 === 0 ? "peony" : "ring");
          } else {
            launchRocket(true);
          }
        }, i * staggerMs);
        timers.push(t);
      }
    };

    const step = (now: number) => {
      if (!isVisible || !isInView || motionQuery.matches) {
        rafId = null;
        return;
      }

      const dt = Math.min(34, Math.max(8, now - lastTime));
      const dtScale = dt / 16.667;
      lastTime = now;

      if (now >= nextAutoLaunchAt) {
        launchRocket();
        if (Math.random() > 0.45) {
          launchRocket();
        }
        nextAutoLaunchAt = now + 450 + Math.random() * 450;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = light ? "source-over" : "lighter";

      // Update & draw rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.elapsed += dt;
        const progress = Math.min(1, r.elapsed / r.duration);
        const eased = 1 - (1 - progress) * (1 - progress);
        const prevX = r.x;
        const prevY = r.y;
        r.x = r.startX + (r.targetX - r.startX) * eased;
        r.y = r.startY + (r.targetY - r.startY) * eased;

        // Rocket head + trail spark
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = r.palette[0];
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        r.trailTimer += dt;
        if (r.trailTimer >= 28) {
          r.trailTimer = 0;
          addSpark({
            x: r.x,
            y: r.y,
            prevX: r.x,
            prevY: r.y,
            vx: (Math.random() - 0.5) * 0.7,
            vy: 0.6 + Math.random() * 0.9,
            color: r.palette[1],
            alpha: 0.75,
            decay: 0.04,
            drag: 0.95,
            gravity: 0.03,
            width: 1.4,
            glitter: false,
          });
        }

        if (progress >= 1) {
          createBurst(r.x, r.y, r.palette, r.burstType);
          swapAndPop(rockets, i);
        }
      }

      // Update & draw burst flashes (2 concentric layered circles, no radial gradient)
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.alpha -= f.decay * dtScale;
        if (f.alpha <= 0.02) {
          swapAndPop(flashes, i);
          continue;
        }
        ctx.fillStyle = f.color;
        ctx.globalAlpha = f.alpha * 0.28;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = f.alpha * 0.65;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update & draw sparks (fast 2-pass stroke: halo + core)
      ctx.lineCap = "round";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.prevX = s.x;
        s.prevY = s.y;
        const dragPow = Math.pow(s.drag, dtScale);
        s.vx *= dragPow;
        s.vy = s.vy * dragPow + s.gravity * dtScale;
        s.x += s.vx * dtScale;
        s.y += s.vy * dtScale;
        s.alpha -= s.decay * dtScale;

        if (s.alpha <= 0.02) {
          swapAndPop(sparks, i);
          continue;
        }

        if (s.glitter && Math.random() < 0.28) {
          continue;
        }

        ctx.strokeStyle = s.color;
        // Pass 1: wider low-alpha halo
        ctx.globalAlpha = s.alpha * 0.28;
        ctx.lineWidth = s.width * 2.8;
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Pass 2: crisp inner core
        ctx.globalAlpha = s.alpha;
        ctx.lineWidth = s.width;
        ctx.beginPath();
        ctx.moveTo(s.prevX, s.prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      rafId = requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (rafId === null && isVisible && isInView && !motionQuery.matches) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleVisibility = () => {
      isVisible = document.visibilityState === "visible";
      if (isVisible) startLoop();
      else stopLoop();
    };

    const handleMotionChange = () => {
      if (motionQuery.matches) {
        stopLoop();
        ctx.clearRect(0, 0, width, height);
      } else {
        startLoop();
      }
    };

    // Trigger a small 2-rocket volley when hero action buttons are clicked
    const parentEl = canvas.parentElement;
    const handleHeroActionClick = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("[data-hero-action], a, button")) {
        fireVolley(3, 120, false);
      }
    };

    resize();
    startLoop();
    // Opening volley of 6 staggered bursts right after load
    fireVolley(6, 160, true);

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
        if (isInView) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 }
    );
    observer.observe(parentEl || canvas);

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibility);
    motionQuery.addEventListener("change", handleMotionChange);
    parentEl?.addEventListener("click", handleHeroActionClick);

    return () => {
      stopLoop();
      timers.forEach((t) => clearTimeout(t));
      observer.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
      motionQuery.removeEventListener("change", handleMotionChange);
      parentEl?.removeEventListener("click", handleHeroActionClick);
    };
  }, [light]);

  return (
    <canvas
      ref={canvasRef}
      id={id}
      aria-hidden="true"
      className={`hero__fireworks ${className}`}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 2,
      }}
    />
  );
}
