import type { GsapInstance } from "@/components/motion/gsap-setup";
import { prefersReducedMotion } from "@/components/motion/prefers-reduced-motion";

type TweenTarget = string | Element | Element[] | NodeListOf<Element>;

export function idleFloat(
  gsapInstance: GsapInstance,
  targets: TweenTarget,
  options: { y?: number; duration?: number; delay?: number } = {},
): ReturnType<GsapInstance["to"]> | null {
  if (prefersReducedMotion()) return null;

  const { y = 8, duration = 3.2, delay = 0 } = options;

  return gsapInstance.to(targets, {
    y: `+=${y}`,
    duration,
    delay,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });
}
