import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";

interface TimelineBarProps {
  duration: number;
  isAnimating: boolean;
}

export default function TimelineBar({
  duration,
  isAnimating,
}: TimelineBarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    if (!isAnimating || !barRef.current) return;

    // Reset position
    if (timelineRef.current) {
      timelineRef.current.kill();
    }

    gsap.set(barRef.current, { x: 0 });

    timelineRef.current = gsap.to(barRef.current, {
      x: "-100%",
      duration,
      ease: "none", // Linear for timeline
    });

    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, [isAnimating, duration]);

  return (
    <div
      ref={containerRef}
      className="w-full h-16 mt-8 overflow-hidden relative"
      style={{
        borderTop: "2px solid rgba(255,255,255,0.3)",
        borderBottom: "2px solid rgba(255,255,255,0.3)",
      }}
    >
      <div ref={barRef} className="flex h-full w-[200%]">
        {Array.from({ length: 200 }, (_, i) => (
          <div
            key={i}
            className="flex-shrink-0 h-full flex items-center justify-center"
            style={{ width: `${100 / 200}%` }}
          >
            {i % 10 === 0 ? (
              <div className="w-px h-full bg-white opacity-60" />
            ) : (
              <div className="w-px h-1/2 bg-white opacity-30" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
