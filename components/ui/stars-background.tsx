"use client";

import { useEffect, useRef, type JSX } from "react";
import { afterIdle } from "@/lib/dom/after-idle";
import { bindOffscreenPlayback } from "@/lib/dom/offscreen-playback";
import { prefersReducedMotion } from "@/components/motion/prefers-reduced-motion";
import { cn } from "@/lib/utils";

interface Star {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  twinkleSpeed: number | null;
}

interface StarsBackgroundProps {
  starDensity?: number;
  allStarsTwinkle?: boolean;
  twinkleProbability?: number;
  minTwinkleSpeed?: number;
  maxTwinkleSpeed?: number;
  className?: string;
}

const MAX_STARS = 90;
const TWINKLE_FRAME_MS = 1000 / 20;

function generateStars(
  width: number,
  height: number,
  options: Required<
    Pick<
      StarsBackgroundProps,
      | "starDensity"
      | "allStarsTwinkle"
      | "twinkleProbability"
      | "minTwinkleSpeed"
      | "maxTwinkleSpeed"
    >
  >,
): Star[] {
  const count = Math.min(MAX_STARS, Math.floor(width * height * options.starDensity));
  return Array.from({ length: count }, () => {
    const shouldTwinkle =
      options.allStarsTwinkle || Math.random() < options.twinkleProbability;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 0.05 + 0.5,
      opacity: Math.random() * 0.5 + 0.5,
      twinkleSpeed: shouldTwinkle
        ? options.minTwinkleSpeed +
          Math.random() * (options.maxTwinkleSpeed - options.minTwinkleSpeed)
        : null,
    };
  });
}

function paintStars(
  context: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  stars: readonly Star[],
  animate: boolean,
): void {
  context.clearRect(0, 0, canvas.width, canvas.height);
  const now = Date.now() * 0.001;

  for (const star of stars) {
    let opacity = star.opacity;
    if (animate && star.twinkleSpeed !== null) {
      opacity = 0.5 + Math.abs(Math.sin(now / star.twinkleSpeed) * 0.5);
    }
    context.beginPath();
    context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    context.fillStyle = `rgba(255, 255, 255, ${opacity})`;
    context.fill();
  }
}

export function StarsBackground({
  starDensity = 0.00012,
  allStarsTwinkle = true,
  twinkleProbability = 0.7,
  minTwinkleSpeed = 0.5,
  maxTwinkleSpeed = 1,
  className,
}: StarsBackgroundProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const options = {
      starDensity,
      allStarsTwinkle,
      twinkleProbability,
      minTwinkleSpeed,
      maxTwinkleSpeed,
    };
    const reduced = prefersReducedMotion();
    const allowTwinkle = !reduced && window.innerWidth >= 768;

    let stars: Star[] = [];
    let playing = false;
    let animationFrameId = 0;
    let lastFrameAt = 0;
    let isActive = true;

    const resize = (): void => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) return;
      canvas.width = width;
      canvas.height = height;
      stars = generateStars(width, height, options);
      paintStars(context, canvas, stars, false);
    };

    const render = (now: number): void => {
      if (!playing || !isActive) return;
      animationFrameId = requestAnimationFrame(render);
      if (now - lastFrameAt < TWINKLE_FRAME_MS) return;
      lastFrameAt = now;
      paintStars(context, canvas, stars, true);
    };

    const setPlaying = (shouldPlay: boolean): void => {
      if (!allowTwinkle || shouldPlay === playing) return;
      playing = shouldPlay;
      cancelAnimationFrame(animationFrameId);
      if (shouldPlay) animationFrameId = requestAnimationFrame(render);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    let releasePlayback = (): void => undefined;
    const cancelIdle = afterIdle(() => {
      if (!isActive || !allowTwinkle) return;
      releasePlayback = bindOffscreenPlayback(canvas, setPlaying);
    });

    return () => {
      isActive = false;
      playing = false;
      cancelIdle();
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      releasePlayback();
    };
  }, [
    allStarsTwinkle,
    maxTwinkleSpeed,
    minTwinkleSpeed,
    starDensity,
    twinkleProbability,
  ]);

  return (
    <canvas
      ref={canvasRef}
      className={cn("absolute inset-0 h-full w-full", className)}
      aria-hidden="true"
    />
  );
}
