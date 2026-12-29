"use client";

import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const SQRT_5000 = Math.sqrt(5000);

export interface StaggerTestimonialItem {
  tempId: string | number;
  testimonial: string;
  by: string;
  imgSrc: string;
}

const defaultTestimonials: StaggerTestimonialItem[] = [
  {
    tempId: 0,
    testimonial: "Fast reply, always active.",
    by: "Abhishek ub, KCC",
    imgSrc:
      "https://ui-avatars.com/api/?name=Abhishek+ub&background=F4A261&color=000&size=150&font-size=0.4&bold=true",
  },
  {
    tempId: 1,
    testimonial: "Beginner friendly.",
    by: "Aljas, KCC",
    imgSrc:
      "https://ui-avatars.com/api/?name=Aljas&background=E76F51&color=000&size=150&font-size=0.4&bold=true",
  },
  {
    tempId: 2,
    testimonial: "Always up to date with new tech stacks and updates.",
    by: "Sameer Kongath, KCC",
    imgSrc:
      "https://ui-avatars.com/api/?name=Sameer+Kongath&background=2A9D8F&color=000&size=150&font-size=0.4&bold=true",
  },
];

interface TestimonialCardProps {
  position: number;
  testimonial: StaggerTestimonialItem;
  handleMove: (steps: number) => void;
  cardSize: number;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({
  position,
  testimonial,
  handleMove,
  cardSize,
}) => {
  const isCenter = position === 0;

  return (
    <div
      onClick={() => handleMove(position)}
      className={cn(
        "absolute left-1/2 top-1/2 cursor-pointer border-[3px] border-black p-4 sm:p-8 transition-all duration-500 ease-in-out",
        isCenter
          ? "z-10 bg-[#FFE66D] text-black"
          : "z-0 bg-white text-black hover:bg-[#E6F9F6]"
      )}
      style={{
        width: cardSize,
        height: cardSize,
        clipPath:
          cardSize < 300
            ? "polygon(34px 0%, calc(100% - 34px) 0%, 100% 34px, 100% 100%, calc(100% - 34px) 100%, 34px 100%, 0 100%, 0 0)"
            : "polygon(50px 0%, calc(100% - 50px) 0%, 100% 50px, 100% 100%, calc(100% - 50px) 100%, 50px 100%, 0 100%, 0 0)",
        transform: `
          translate(-50%, -50%) 
          translateX(${(cardSize < 300 ? cardSize / 1.75 : cardSize / 1.5) * position}px)
          translateY(${isCenter ? (cardSize < 300 ? -32 : -55) : position % 2 ? 12 : -12}px)
          rotate(${isCenter ? 0 : position % 2 ? 2.5 : -2.5}deg)
        `,
        boxShadow: isCenter
          ? "0px 6px 0px 3px #000000"
          : "4px 4px 0px 0px rgba(0,0,0,0.2)",
      }}
    >
      <span
        className="absolute block origin-top-right rotate-45 bg-black"
        style={{
          right: -2,
          top: cardSize < 300 ? 32 : 48,
          width: cardSize < 300 ? Math.sqrt(34 * 34 * 2) : SQRT_5000,
          height: 3,
        }}
      />
      <img
        src={testimonial.imgSrc}
        alt={testimonial.by.split(",")[0]}
        className="mb-2 sm:mb-4 h-8 w-8 sm:h-14 sm:w-12 border-2 border-black bg-white object-cover object-top"
        style={{
          boxShadow: "2px 2px 0px #000000",
        }}
      />
      <h3 className="text-[11px] sm:text-lg font-extrabold leading-snug sm:leading-relaxed text-black line-clamp-4 sm:line-clamp-5">
        &ldquo;{testimonial.testimonial}&rdquo;
      </h3>
      <p className="absolute bottom-3 left-4 right-4 sm:bottom-8 sm:left-8 sm:right-8 mt-2 text-[9px] sm:text-sm font-black uppercase tracking-wide text-black/75 truncate">
        — {testimonial.by}
      </p>
    </div>
  );
};

export const StaggerTestimonials: React.FC<{
  items?: StaggerTestimonialItem[];
}> = ({ items }) => {
  const [cardSize, setCardSize] = useState(365);
  const [isPaused, setIsPaused] = useState(false);
  const [testimonialsList, setTestimonialsList] = useState<
    StaggerTestimonialItem[]
  >(items && items.length > 0 ? items : defaultTestimonials);

  useEffect(() => {
    if (items && items.length > 0) {
      setTestimonialsList(items);
    }
  }, [items]);

  const handleMove = (steps: number) => {
    setTestimonialsList((prev) => {
      const newList = [...prev];
      if (steps > 0) {
        for (let i = steps; i > 0; i--) {
          const item = newList.shift();
          if (!item) return prev;
          newList.push({ ...item, tempId: Math.random() });
        }
      } else {
        for (let i = steps; i < 0; i++) {
          const item = newList.pop();
          if (!item) return prev;
          newList.unshift({ ...item, tempId: Math.random() });
        }
      }
      return newList;
    });
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      handleMove(1);
    }, 3500);
    return () => clearInterval(timer);
  }, [isPaused]);

  useEffect(() => {
    const updateSize = () => {
      const { matches } = window.matchMedia("(min-width: 640px)");
      setCardSize(matches ? 365 : 185);
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ height: cardSize < 300 ? 380 : 560 }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {testimonialsList.map((testimonial, index) => {
        const position =
          testimonialsList.length % 2
            ? index - (testimonialsList.length + 1) / 2
            : index - testimonialsList.length / 2;
        return (
          <TestimonialCard
            key={testimonial.tempId}
            testimonial={testimonial}
            handleMove={handleMove}
            position={position}
            cardSize={cardSize}
          />
        );
      })}
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-3 z-20">
        <button
          type="button"
          onClick={() => handleMove(-1)}
          className={cn(
            "flex h-12 w-12 items-center justify-center text-black transition-all cursor-pointer",
            "bg-white border-[3px] border-black shadow-[3px_3px_0px_#000] hover:bg-[#FFE66D] hover:-translate-x-0.5 hover:-translate-y-0.5"
          )}
          aria-label="Previous testimonial"
        >
          <ChevronLeft className="h-5 w-5 stroke-[2.5]" />
        </button>
        <button
          type="button"
          onClick={() => handleMove(1)}
          className={cn(
            "flex h-12 w-12 items-center justify-center text-black transition-all cursor-pointer",
            "bg-white border-[3px] border-black shadow-[3px_3px_0px_#000] hover:bg-[#FFE66D] hover:-translate-x-0.5 hover:-translate-y-0.5"
          )}
          aria-label="Next testimonial"
        >
          <ChevronRight className="h-5 w-5 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
};
