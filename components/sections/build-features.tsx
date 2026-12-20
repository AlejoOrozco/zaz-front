"use client";

import {
  useEffect,
  useRef,
  useState,
  type JSX,
  type KeyboardEvent,
} from "react";
import { prefersReducedMotion } from "@/components/motion/prefers-reduced-motion";
import { useInView } from "@/lib/dom/use-in-view";
import { cn } from "@/lib/utils";
import { BuildPreview, type BuildFeatureId } from "./build-preview";

interface BuildFeature {
  id: BuildFeatureId;
  phrase: string;
  label: string;
  description: string;
}

interface BuildFeaturesProps {
  headline: string;
  lead: string;
  features: readonly [BuildFeature, ...BuildFeature[]];
}

const AUTO_MS = 4000;
const PAUSE_MS = 6000;

function useFeatureSelection(count: number, enabled: boolean) {
  const [activeIndex, setActiveIndex] = useState(0);
  const pausedUntil = useRef(0);

  useEffect(() => {
    if (!enabled) return;

    const interval = window.setInterval(() => {
      if (prefersReducedMotion() || Date.now() < pausedUntil.current) return;
      setActiveIndex((previous) => (previous + 1) % count);
    }, AUTO_MS);
    return () => window.clearInterval(interval);
  }, [count, enabled]);

  function select(index: number): void {
    pausedUntil.current = Date.now() + PAUSE_MS;
    setActiveIndex(index);
  }

  return { activeIndex, select };
}

function FeaturePhrases({
  headline,
  lead,
  features,
  activeIndex,
  select,
}: BuildFeaturesProps & {
  activeIndex: number;
  select: (index: number) => void;
}): JSX.Element {
  const groupRef = useRef<HTMLParagraphElement>(null);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number): void {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const next = (index + delta + features.length) % features.length;
    select(next);
    groupRef.current
      ?.querySelectorAll<HTMLButtonElement>("[data-build-phrase]")[next]
      ?.focus();
  }

  return (
    <p
      ref={groupRef}
      className="text-[clamp(1.25rem,2.4vw,1.75rem)] font-medium leading-[1.45] tracking-tight"
      role="group"
      aria-label={headline}
    >
      <span className="text-ink-3">{lead} </span>
      {features.map((feature, index) => {
        const isActive = index === activeIndex;
        const isLast = index === features.length - 1;
        return (
          <span key={feature.id}>
            <span className="inline-block">
              <button
                type="button"
                data-build-phrase
                aria-pressed={isActive}
                onClick={() => select(index)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={cn(
                  "rounded-sm transition-[color,text-shadow,opacity] duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30",
                  isActive
                    ? "text-ink build-phrase-active"
                    : "text-ink-3/70 hover:text-ink-2",
                )}
              >
                {feature.phrase}
              </button>
              <span className="text-ink-3/70">.</span>
            </span>
            {!isLast && " "}
          </span>
        );
      })}
    </p>
  );
}

const PREVIEW_PLAY_MARGIN = "400px 0px";

function FeatureCopy({
  features,
  activeId,
}: {
  features: readonly [BuildFeature, ...BuildFeature[]];
  activeId: BuildFeatureId;
}): JSX.Element {
  return (
    <div className="mt-10 grid border-t border-line pt-6">
      {features.map((feature) => {
        const isActive = feature.id === activeId;
        return (
          <article
            key={feature.id}
            className={cn(
              "col-start-1 row-start-1 transition-opacity duration-300 ease-out motion-reduce:transition-none",
              isActive ? "opacity-100" : "pointer-events-none opacity-0",
            )}
            aria-hidden={!isActive}
            inert={!isActive}
          >
            <h3 className="text-base font-medium text-ink">{feature.label}</h3>
            <p className="mt-1 max-w-xl text-base leading-relaxed text-ink-2">
              {feature.description}
            </p>
          </article>
        );
      })}
    </div>
  );
}

export function BuildFeatures(props: BuildFeaturesProps): JSX.Element {
  const { features } = props;
  const previewRef = useRef<HTMLDivElement>(null);
  const isPreviewNear = useInView(previewRef, PREVIEW_PLAY_MARGIN);
  const { activeIndex, select } = useFeatureSelection(
    features.length,
    isPreviewNear,
  );
  const active = features[activeIndex] ?? features[0];

  return (
    <>
      <div data-build-reveal className="min-w-0">
        <FeaturePhrases {...props} activeIndex={activeIndex} select={select} />
        <FeatureCopy features={features} activeId={active.id} />
      </div>
      <div
        ref={previewRef}
        data-build-reveal
        className="min-w-0 lg:sticky lg:top-24 lg:-mr-4 xl:-mr-8"
      >
        <BuildPreview activeId={active.id} alt={active.label} />
      </div>
    </>
  );
}
