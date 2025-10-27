import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";

interface OdometerDisplayProps {
  startNumber: number;
  endNumber: number;
  duration: number;
  fontSize: number;
  color: string;
  easing: string;
  unitLabel: string;
  isAnimating: boolean;
}

// Helper function to convert number to digit array
function getDigits(num: number): { digits: number[] } {
  const integerPart = Math.floor(num);
  const integerDigits = integerPart.toString().split("").map(Number);

  return { digits: integerDigits };
}

export default function OdometerDisplay({
  startNumber,
  endNumber,
  duration,
  fontSize,
  color,
  easing,
  unitLabel,
  isAnimating,
}: OdometerDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const digitRefs = useRef<(HTMLDivElement | null)[]>([]);
  const animationsRef = useRef<gsap.core.Tween[]>([]);

  // Get start and end digits
  const startDigits = getDigits(startNumber);
  const endDigits = getDigits(endNumber);

  // Determine the maximum length
  const maxIntegerLength = Math.max(
    startDigits.digits.length,
    endDigits.digits.length
  );

  useEffect(() => {
    // Pad start and end digits to maxIntegerLength for proper alignment
    const paddedStartDigits = [
      ...Array(maxIntegerLength - startDigits.digits.length).fill(0),
      ...startDigits.digits,
    ];
    const paddedEndDigits = [
      ...Array(maxIntegerLength - endDigits.digits.length).fill(0),
      ...endDigits.digits,
    ];

    // Initialize positions for all digits based on startNumber
    digitRefs.current.forEach((ref, index) => {
      if (ref) {
        const startDigit = paddedStartDigits[index] ?? 0;
        gsap.set(ref, { y: -startDigit * fontSize });
      }
    });

    if (!isAnimating) {
      return;
    }

    // Kill all previous animations
    animationsRef.current.forEach((anim) => anim.kill());
    animationsRef.current = [];

    // Animate integer digits
    digitRefs.current.forEach((ref, index) => {
      if (!ref) return;

      const startDigit = paddedStartDigits[index] ?? 0;
      const endDigit = paddedEndDigits[index] ?? 0;

      // Calculate total distance to travel
      // Add extra full rotations for odometer effect
      const extraRotations = (maxIntegerLength - index) * 10; // More rotations for higher digits
      const digitTravel = endDigit - startDigit;

      // Target position: start position + travel distance + extra rotations
      const currentY = -startDigit * fontSize;
      const targetY =
        currentY - digitTravel * fontSize - extraRotations * fontSize;

      const anim = gsap.to(ref, {
        y: targetY,
        duration: duration,
        ease: easing,
      });

      animationsRef.current.push(anim);
    });

    return () => {
      animationsRef.current.forEach((anim) => anim.kill());
    };
  }, [
    isAnimating,
    startNumber,
    endNumber,
    duration,
    easing,
    fontSize,
    maxIntegerLength,
  ]);

  // Helper component for a single odometer digit
  const OdometerDigit = ({
    digitIndex,
    refSetter,
  }: {
    digitIndex: number;
    refSetter: (ref: HTMLDivElement | null) => void;
  }) => {
    return (
      <div
        style={{
          display: "inline-block",
          overflow: "hidden",
          height: fontSize,
          position: "relative",
        }}
      >
        <div
          ref={refSetter}
          style={{
            fontSize: `${fontSize}px`,
            fontWeight: "bold",
            color,
            fontFamily: "system-ui, -apple-system, sans-serif",
            lineHeight: 1,
            transition: "transform 0.1s ease-out",
          }}
        >
          {Array.from({ length: 200 }, (_, i) => (
            <div
              key={i}
              style={{ height: fontSize, lineHeight: `${fontSize}px` }}
            >
              {i % 10}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div ref={containerRef} className="flex items-baseline">
      {/* Integer digits */}
      {Array.from({ length: maxIntegerLength }, (_, i) => (
        <OdometerDigit
          key={`int-${i}`}
          digitIndex={i}
          refSetter={(ref) => {
            digitRefs.current[i] = ref;
          }}
        />
      ))}

      {/* Unit label */}
      <div
        style={{
          fontSize: `${fontSize * 0.5}px`,
          marginLeft: "12px",
          color,
          fontFamily: "system-ui, -apple-system, sans-serif",
          lineHeight: 1,
        }}
      >
        {unitLabel}
      </div>
    </div>
  );
}
