"use client";

import type { gsap } from "gsap";
import Image from "next/image";
import { useLayoutEffect, useRef, useState, type JSX, type RefObject } from "react";
import { ensureGsap, prefersReducedMotion } from "@/components/motion/gsap-setup";
import {
  BUILD_PREVIEW_IMAGES,
  BUILD_PREVIEW_SIZES,
  OPTIMIZED_IMAGE_QUALITY,
  type BuildFeatureId,
} from "@/lib/images";
import styles from "./build-preview.module.css";

export type { BuildFeatureId };

const FEATURE_ORDER = Object.keys(BUILD_PREVIEW_IMAGES) as BuildFeatureId[];
const CROSSFADE_SECONDS = 1;

function nextFeatureId(activeId: BuildFeatureId): BuildFeatureId {
  const index = FEATURE_ORDER.indexOf(activeId);
  const nextIndex = index < 0 ? 0 : (index + 1) % FEATURE_ORDER.length;
  return FEATURE_ORDER[nextIndex] ?? activeId;
}

/** The visible frame, the one fading in, and the next frame so the swap is already decoded. */
function mountedPreviewIds(
  shownId: BuildFeatureId,
  activeId: BuildFeatureId,
): BuildFeatureId[] {
  const ids = [shownId];
  if (activeId !== shownId) ids.push(activeId);
  const upcomingId = nextFeatureId(activeId);
  if (upcomingId !== shownId && upcomingId !== activeId) ids.push(upcomingId);
  return ids;
}

function usePreviewCrossfade(
  activeId: BuildFeatureId,
  isReady: boolean,
  onSettled: () => void,
): RefObject<HTMLDivElement | null> {
  const maskRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const onSettledRef = useRef(onSettled);

  useLayoutEffect(() => {
    onSettledRef.current = onSettled;
  }, [onSettled]);

  useLayoutEffect(() => {
    const mask = maskRef.current;
    if (!mask) return;

    tweenRef.current?.kill();
    if (!isReady) return;

    const images = mask.querySelectorAll<HTMLImageElement>("img");
    tweenRef.current = ensureGsap().to(images, {
      opacity: (_index: number, image: HTMLImageElement): number =>
        Number(image.dataset.buildPreview === activeId),
      duration: prefersReducedMotion() ? 0 : CROSSFADE_SECONDS,
      ease: "sine.inOut",
      onComplete: () => {
        onSettledRef.current();
      },
    });

    return () => {
      tweenRef.current?.kill();
    };
  }, [activeId, isReady]);

  return maskRef;
}

export function BuildPreview({ activeId }: { activeId: BuildFeatureId }): JSX.Element {
  const [shownId, setShownId] = useState(activeId);
  const [loadedIds, setLoadedIds] = useState<ReadonlySet<string>>(() => new Set());
  const maskRef = usePreviewCrossfade(
    activeId,
    loadedIds.has(activeId),
    () => {
      setShownId(activeId);
    },
  );

  const mountedIds = mountedPreviewIds(shownId, activeId);

  return (
    <div className={styles.frame}>
      <div className={`relative ${styles.mask}`} ref={maskRef}>
        {mountedIds.map((id) => (
          <Image
            key={id}
            data-build-preview={id}
            src={BUILD_PREVIEW_IMAGES[id]}
            alt=""
            fill
            sizes={BUILD_PREVIEW_SIZES}
            quality={OPTIMIZED_IMAGE_QUALITY}
            fetchPriority={id === activeId ? "auto" : "low"}
            className={styles.image}
            onLoad={() => {
              setLoadedIds((previous) =>
                previous.has(id) ? previous : new Set(previous).add(id),
              );
            }}
          />
        ))}
      </div>
    </div>
  );
}
