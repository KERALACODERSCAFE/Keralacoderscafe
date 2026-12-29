"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Rewind, FastForward } from "lucide-react";

export interface CarouselItem {
  id: number;
  title: string;
}

const createInfiniteItems = (originalItems: CarouselItem[]) => {
  const items: Array<Omit<CarouselItem, "id"> & { id: string; originalIndex: number }> = [];
  for (let i = 0; i < 3; i++) {
    originalItems.forEach((item, index) => {
      items.push({
        ...item,
        id: `${i}-${item.id}`,
        originalIndex: index,
      });
    });
  }
  return items;
};

const RulerLines = ({
  top = true,
  totalLines = 100,
}: {
  top?: boolean;
  totalLines?: number;
}) => {
  const lines = [];
  const lineSpacing = 100 / (totalLines - 1);

  for (let i = 0; i < totalLines; i++) {
    const isFifth = i % 5 === 0;
    const isCenter = i === Math.floor(totalLines / 2);

    let height = "h-2.5";
    let color = "bg-white/25";

    if (isCenter) {
      height = "h-6";
      color = "bg-[#00D9C0]";
    } else if (isFifth) {
      height = "h-4";
      color = "bg-white/70";
    }

    const positionClass = top ? "top-0" : "bottom-0";

    lines.push(
      <div
        key={i}
        className={`absolute w-0.5 ${height} ${color} ${positionClass}`}
        style={{ left: `${i * lineSpacing}%` }}
      />
    );
  }

  return <div className="relative w-full h-6 px-4">{lines}</div>;
};

export function RulerCarousel({
  originalItems,
  compact = false,
  autoPlayMs = 0,
}: {
  originalItems: CarouselItem[];
  compact?: boolean;
  autoPlayMs?: number;
}) {
  const infiniteItems = createInfiniteItems(originalItems);
  const itemsPerSet = originalItems.length;
  const initialIndex = itemsPerSet + Math.min(2, Math.max(0, itemsPerSet - 1));

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isResetting, setIsResetting] = useState(false);
  const previousIndexRef = useRef(initialIndex);

  const handleItemClick = (newIndex: number) => {
    if (isResetting) return;

    const targetOriginalIndex = newIndex % itemsPerSet;
    const possibleIndices = [
      targetOriginalIndex,
      targetOriginalIndex + itemsPerSet,
      targetOriginalIndex + itemsPerSet * 2,
    ];

    let closestIndex = possibleIndices[0];
    let smallestDistance = Math.abs(possibleIndices[0] - activeIndex);

    for (const index of possibleIndices) {
      const distance = Math.abs(index - activeIndex);
      if (distance < smallestDistance) {
        smallestDistance = distance;
        closestIndex = index;
      }
    }

    previousIndexRef.current = activeIndex;
    setActiveIndex(closestIndex);
  };

  const handlePrevious = () => {
    if (isResetting) return;
    setActiveIndex((prev) => prev - 1);
  };

  const handleNext = () => {
    if (isResetting) return;
    setActiveIndex((prev) => prev + 1);
  };

  useEffect(() => {
    if (!autoPlayMs || autoPlayMs <= 0) return;
    const timer = setInterval(() => {
      if (!isResetting) {
        setActiveIndex((prev) => prev + 1);
      }
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [autoPlayMs, isResetting]);

  useEffect(() => {
    if (isResetting) return;

    if (activeIndex < itemsPerSet) {
      setIsResetting(true);
      setTimeout(() => {
        setActiveIndex(activeIndex + itemsPerSet);
        setIsResetting(false);
      }, 0);
    } else if (activeIndex >= itemsPerSet * 2) {
      setIsResetting(true);
      setTimeout(() => {
        setActiveIndex(activeIndex - itemsPerSet);
        setIsResetting(false);
      }, 0);
    }
  }, [activeIndex, itemsPerSet, isResetting]);

  useEffect(() => {
    if (compact) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isResetting) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setActiveIndex((prev) => prev - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setActiveIndex((prev) => prev + 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isResetting, compact]);

  const itemStep = compact ? 380 : 500;
  const itemWidth = compact ? 300 : 400;
  const itemGap = compact ? 80 : 100;
  const centerIndexOffset = (infiniteItems.length - 1) / 2;
  const targetX = (centerIndexOffset - activeIndex) * itemStep;

  const currentPage = ((activeIndex % itemsPerSet) + itemsPerSet) % itemsPerSet + 1;
  const totalPages = itemsPerSet;

  return (
    <div
      className={`w-full flex flex-col items-center justify-center bg-black text-white ${
        compact ? "py-6 border-y border-white/15" : "h-screen"
      }`}
    >
      <div
        className={`w-full flex flex-col justify-center relative ${
          compact ? "h-[132px]" : "h-[200px]"
        }`}
      >
        <div className="flex items-center justify-center">
          <RulerLines top />
        </div>
        <div className="flex items-center justify-center w-full h-full relative overflow-hidden">
          <motion.div
            className="flex items-center"
            style={{ gap: `${itemGap}px` }}
            animate={{
              x: targetX,
            }}
            transition={
              isResetting
                ? { duration: 0 }
                : {
                    type: "spring",
                    stiffness: 240,
                    damping: 24,
                    mass: 1,
                  }
            }
          >
            {infiniteItems.map((item, index) => {
              const isActive = index === activeIndex;

              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(index)}
                  className={`${
                    compact
                      ? "text-2xl md:text-3xl"
                      : "text-4xl md:text-6xl"
                  } font-black uppercase tracking-tight whitespace-nowrap cursor-pointer flex items-center justify-center shrink-0 ${
                    isActive
                      ? "text-[#00D9C0]"
                      : "text-white/35 hover:text-white/70"
                  }`}
                  animate={{
                    scale: isActive ? 1 : 0.78,
                    opacity: isActive ? 1 : 0.4,
                  }}
                  transition={
                    isResetting
                      ? { duration: 0 }
                      : {
                          type: "spring",
                          stiffness: 400,
                          damping: 25,
                        }
                  }
                  style={{
                    width: `${itemWidth}px`,
                  }}
                >
                  {item.title}
                </motion.button>
              );
            })}
          </motion.div>
        </div>

        <div className="flex items-center justify-center">
          <RulerLines top={false} />
        </div>
      </div>

      <div className={`flex items-center justify-center gap-4 ${compact ? "mt-4" : "mt-10"}`}>
        <button
          type="button"
          onClick={handlePrevious}
          disabled={isResetting}
          className="flex items-center justify-center cursor-pointer text-white/70 hover:text-[#00D9C0] transition-colors"
          aria-label="Previous item"
        >
          <Rewind className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5 font-mono text-xs">
          <span className="font-bold text-white">{currentPage}</span>
          <span className="text-white/40">/</span>
          <span className="text-white/60">{totalPages}</span>
        </div>

        <button
          type="button"
          onClick={handleNext}
          disabled={isResetting}
          className="flex items-center justify-center cursor-pointer text-white/70 hover:text-[#00D9C0] transition-colors"
          aria-label="Next item"
        >
          <FastForward className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
