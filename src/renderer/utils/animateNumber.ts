import { gsap } from "gsap";

export function animateNumber(
  start: number,
  end: number,
  duration: number,
  easing: string,
  onUpdate: (value: number) => void
): gsap.core.Timeline {
  const obj = { value: start };
  const delta = end - start;

  const timeline = gsap.timeline();

  timeline.to(obj, {
    value: end,
    duration,
    ease: easing,
    onUpdate: () => {
      onUpdate(obj.value);
    },
  });

  return timeline;
}
