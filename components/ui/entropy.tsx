"use client";

import { useEffect, useRef, type JSX } from "react";
import { afterIdle } from "@/lib/dom/after-idle";
import { bindOffscreenPlayback } from "@/lib/dom/offscreen-playback";
import { prefersReducedMotion } from "@/components/motion/prefers-reduced-motion";
import {
  createEntropyWorld,
  drawEntropyWorld,
  gridSizeForViewport,
  refreshNeighbors,
  stepEntropyWorld,
} from "@/components/ui/entropy-sim";

const MAX_DPR = 1.25;
const FRAME_INTERVAL_MS = 1000 / 30;

interface EntropyProps {
  className?: string;
  theme?: "light" | "dark";
}

export function Entropy({
  className = "",
  theme = "light",
}: EntropyProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const maybeContext = canvas.getContext("2d", { alpha: true });
    if (!maybeContext) return;
    const context: CanvasRenderingContext2D = maybeContext;
    const particleColor = theme === "light" ? "#0A0A0A" : "#FFFFFF";
    const reduced = prefersReducedMotion();

    let world = createEntropyWorld(1, 2);
    let frame = 0;
    let animationId = 0;
    let lastFrameAt = 0;
    let isActive = true;
    let playing = false;
    let size = 0;

    const resize = (): void => {
      const nextSize = Math.max(1, Math.round(canvas.clientWidth));
      if (nextSize === size) return;
      size = nextSize;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      world = createEntropyWorld(size, gridSizeForViewport(window.innerWidth));
      refreshNeighbors(world);
      drawEntropyWorld(context, world, particleColor);
    };

    const animate = (now: number): void => {
      if (!isActive || !playing) return;
      animationId = requestAnimationFrame(animate);
      if (now - lastFrameAt < FRAME_INTERVAL_MS) return;
      lastFrameAt = now;
      stepEntropyWorld(world, frame);
      drawEntropyWorld(context, world, particleColor);
      frame += 1;
    };

    const setPlaying = (shouldPlay: boolean): void => {
      if (!isActive || reduced || shouldPlay === playing) return;
      playing = shouldPlay;
      cancelAnimationFrame(animationId);
      if (shouldPlay) animationId = requestAnimationFrame(animate);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    let releasePlayback = (): void => undefined;
    const cancelIdle = afterIdle(() => {
      if (!isActive) return;
      releasePlayback = bindOffscreenPlayback(
        canvas.parentElement ?? canvas,
        setPlaying,
      );
    });

    return () => {
      isActive = false;
      playing = false;
      cancelIdle();
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      releasePlayback();
    };
  }, [theme]);

  return (
    <div
      className={`relative aspect-square w-full overflow-hidden border border-line bg-paper ${className}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
