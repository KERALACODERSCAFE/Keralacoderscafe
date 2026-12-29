"use client";

import { ReactLenis } from "lenis/react";
import type { ReactNode } from "react";

export default function SmoothScroll({ children }: { children: ReactNode }) {
  return (
    <ReactLenis root options={{ lerp: 0.2, duration: 0.8, smoothWheel: true }}>
      {children}
    </ReactLenis>
  );
}
