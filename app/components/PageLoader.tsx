"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import HeroFireworks from "./HeroFireworks";

const PageLoader: React.FC = () => {
  const lineRef = useRef<SVGTextElement>(null);
  const penRef = useRef<SVGGElement>(null);
  const lensHoleRef = useRef<SVGCircleElement>(null);
  const lensGlassRef = useRef<SVGCircleElement>(null);
  const lensRimRef = useRef<SVGCircleElement>(null);
  const lensViewRef = useRef<SVGUseElement>(null);

  const [isVisible, setIsVisible] = useState(true);
  const [isFading, setIsFading] = useState(false);

  const dismissLoader = () => {
    setIsFading(true);
    try {
      localStorage.setItem("kcc_loader_seen", Date.now().toString());
    } catch {}
    window.dispatchEvent(new CustomEvent("kcc_loader_finished"));
    setTimeout(() => {
      setIsVisible(false);
      document.documentElement.classList.remove("kcc-loader-active");
    }, 350);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    const active = document.documentElement.classList.contains("kcc-loader-active");
    if (!active) {
      setIsVisible(false);
      return;
    }

    const lineEl = lineRef.current;
    const pen = penRef.current;
    const lensHole = lensHoleRef.current;
    const lensGlass = lensGlassRef.current;
    const lensRim = lensRimRef.current;
    const lensView = lensViewRef.current;

    if (!lineEl || !pen || !lensHole || !lensGlass || !lensRim || !lensView) {
      dismissLoader();
      return;
    }

    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;

    const runAnimation = async () => {
      await Promise.race([
        document.fonts.load('54px "Chilanka"').catch(() => {}),
        new Promise((resolve) => setTimeout(resolve, 300)),
      ]);

      if (cancelled) return;

      const box = lineEl.getBBox();
      const MID = 600;

      const turn = (x: number, y: number, angleDeg: number, cy: number) => {
        const r = (angleDeg * Math.PI) / 180;
        const dx = x - MID;
        const dy = y - cy;
        return {
          x: MID + dx * Math.cos(r) - dy * Math.sin(r),
          y: cy + dx * Math.sin(r) + dy * Math.cos(r),
        };
      };

      tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          setTimeout(() => {
            if (!cancelled) dismissLoader();
          }, 900);
        },
      });

      const startPt = turn(box.x - 30, box.y + box.height * 0.55, -1.2, 135);
      const tip = { x: startPt.x, y: startPt.y };
      const ZOOM = 1.85;
      const lens = [lensHole, lensGlass, lensRim];
      const place = () => {
        const x = tip.x.toFixed(1);
        const y = tip.y.toFixed(1);
        lens.forEach((c) => {
          c.setAttribute("cx", x);
          c.setAttribute("cy", y);
        });
        lensView.setAttribute("transform", `translate(${x},${y}) scale(${ZOOM}) translate(${-x},${-y})`);
      };
      place();

      tl.to(pen, { opacity: 1, duration: 0.15 }, 0);

      // Write "ഈ യാത്രയിൽ ഒപ്പം നിന്ന എല്ലാവർക്കും നന്ദി..." with pen + magnifying lens
      const dur = 2.4;
      let t = 0.15;
      const lineStart = turn(box.x, box.y + box.height * 0.55, -1.2, 135);
      tl.to(tip, { x: lineStart.x, y: lineStart.y, duration: 0.12, ease: "power2.inOut", onUpdate: place }, t);
      t += 0.12;

      tl.fromTo(
        lineEl,
        { clipPath: "inset(-10% 100% -10% 0)" },
        { clipPath: "inset(-10% 0% -10% 0)", duration: dur, ease: "none" },
        t
      );

      const run = { p: 0 };
      tl.to(
        run,
        {
          p: 1,
          duration: dur,
          ease: "none",
          onUpdate() {
            const x = box.x + box.width * run.p;
            const y = box.y + box.height * (0.42 + 0.22 * Math.sin(run.p * Math.PI * 14));
            const q = turn(x, y, -1.2, 135);
            tip.x = q.x;
            tip.y = q.y;
            place();
          },
        },
        t
      );
      t += dur + 0.12;

      // Lift pen away
      tl.to(tip, { x: "+=90", y: "-=110", duration: 0.4, ease: "power2.in", onUpdate: place }, t);
      tl.to(pen, { opacity: 0, duration: 0.25 }, t + 0.12);

      if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) {
        tl.progress(1);
        setTimeout(() => {
          if (!cancelled) dismissLoader();
        }, 700);
      } else {
        tl.play();
      }
    };

    runAnimation();

    const onKey = (e: KeyboardEvent) => {
      if (["Escape", "Enter", " "].includes(e.key)) dismissLoader();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKey);
      if (tl) tl.kill();
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div
      onClick={dismissLoader}
      role="button"
      tabIndex={0}
      aria-label="Kerala Coders Cafe intro. Click or press Escape to skip."
      className={`kcc-loader-wrapper fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#090d16] transition-opacity duration-300 ease-out cursor-pointer select-none px-4 ${
        isFading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=Chilanka&family=Montserrat:wght@900&display=swap");
        .kcc-paper-grain {
          opacity: 0.25;
          mix-blend-mode: screen;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' seed='2'/%3E%3CfeColorMatrix values='0 0 0 0 .75 0 0 0 0 .82 0 0 0 0 .95 0 0 0 .12 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23p)'/%3E%3C/svg%3E");
        }
        .kcc-intro-svg {
          fill: currentColor;
          overflow: visible;
        }
        .kcc-intro-pen {
          opacity: 0;
        }
        .kcc-intro-pen .glass {
          fill: #090d16;
        }
        .kcc-intro-pen .rim {
          fill: none;
          stroke: #FFE66D;
          stroke-width: 2.5;
          filter: drop-shadow(0 0 8px rgba(255, 230, 109, 0.45));
        }
        .kcc-ml-line {
          font: 400 54px/1.2 "Chilanka", var(--font-chilanka), sans-serif;
          fill: #FFE66D;
        }
        .kcc-logo-kerala {
          font: 900 110px "Montserrat", sans-serif;
          letter-spacing: 16px;
          fill: #ffffff;
        }
        .kcc-logo-coders {
          font: 900 92px "Montserrat", sans-serif;
          letter-spacing: 6px;
          fill: #ffffff;
          opacity: 0.95;
        }
        .kcc-logo-cafe {
          font: 400 85px "Playwrite IE", cursive;
          fill: #d95715;
        }
      `}</style>

      {/* Dark Grain Overlay */}
      <div className="kcc-paper-grain pointer-events-none fixed inset-0" />

      {/* Fireworks Background */}
      <HeroFireworks id="loaderFireworks" />

      {/* Immediate KCC SVG Logo */}
      <div className="relative z-10 w-full max-w-[260px] sm:max-w-[340px] mb-2">
        <svg viewBox="0 0 720 250" className="w-full h-auto" aria-hidden="true">
          <g>
            <text x="10" y="100" className="kcc-logo-kerala">KERALA</text>
            <text x="15" y="195" className="kcc-logo-coders">CODERS</text>
            <text x="450" y="195" className="kcc-logo-cafe" transform="rotate(-8, 450, 195)">Cafe</text>
          </g>
        </svg>
      </div>

      {/* Pen-Drawn Malayalam Line */}
      <div className="relative z-10 w-full max-w-[980px] text-white">
        <svg viewBox="20 35 1160 190" className="kcc-intro-svg block w-full h-auto" aria-hidden="true">
          <defs>
            <filter id="inkEdge" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="2" seed="7" result="grain" />
              <feDisplacementMap in="SourceGraphic" in2="grain" scale="2" result="rough" />
              <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="3" result="pool" />
              <feColorMatrix in="pool" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .25 .75" result="dense" />
              <feComposite in="rough" in2="dense" operator="in" />
            </filter>
            <clipPath id="lensClip">
              <circle ref={lensHoleRef} id="lensHole" r="30" />
            </clipPath>
          </defs>

          <g id="ink" filter="url(#inkEdge)">
            <text
              ref={lineRef}
              x="600"
              y="145"
              textAnchor="middle"
              transform="rotate(-1.2 600 135)"
              className="kcc-ml-line"
              style={{ clipPath: "inset(-10% 100% -10% 0)" }}
            >
              ഈ യാത്രയിൽ ഒപ്പം നിന്ന എല്ലാവർക്കും നന്ദി...
            </text>
          </g>

          <g ref={penRef} id="pen" className="kcc-intro-pen">
            <circle ref={lensGlassRef} className="glass" id="lensGlass" r="30" />
            <g clipPath="url(#lensClip)">
              <use ref={lensViewRef} id="lensView" href="#ink" />
            </g>
            <circle ref={lensRimRef} className="rim" id="lensRim" r="30" />
          </g>
        </svg>
      </div>

      {/* Skip Hint */}
      <p className="relative z-10 mt-3 text-xs font-medium text-slate-400 tracking-wide">
        <span className="hidden sm:inline">
          Click anywhere or press <kbd className="px-1.5 py-0.5 bg-white/10 rounded border border-white/20 text-white/80">ESC</kbd> to skip
        </span>
        <span className="sm:hidden">Tap anywhere to skip</span>
      </p>
    </div>
  );
};

export default PageLoader;
