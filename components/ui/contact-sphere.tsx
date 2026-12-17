"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/components/motion/gsap-setup";
import { useInView } from "@/lib/dom/use-in-view";
import { useSite } from "@/components/shell/site-provider";
import type { ContactDithering } from "@/components/ui/contact-dithering";

type ContactShader = typeof ContactDithering;

const SHADER_LOAD_MARGIN = "800px 0px";

interface ContactSphereProps {
  className?: string;
  label?: string;
}

/**
 * Sphere for the inverted contact section.
 * Dark page → light section, black sphere, white label.
 * Light page → dark section, white sphere, black label.
 * The WebGL shader stays unloaded until the section is near the viewport.
 */
export function ContactSphere({
  className,
  label = "contact",
}: ContactSphereProps): JSX.Element {
  const { theme } = useSite();
  const rootRef = useRef<HTMLDivElement>(null);
  const shouldLoadShader = useInView(rootRef, SHADER_LOAD_MARGIN, true);
  const [Shader, setShader] = useState<ContactShader | null>(null);

  const colorBack = theme === "dark" ? "#f5f5f6" : "#0a0a0a";
  const colorFront = theme === "dark" ? "#0a0a0a" : "#fafafa";
  const labelColor = theme === "dark" ? "#ffffff" : "#0a0a0a";
  const speed = prefersReducedMotion() ? 0 : 1.5;

  useEffect(() => {
    if (!shouldLoadShader || Shader) return;

    let cancelled = false;
    void import("@/components/ui/contact-dithering").then((mod) => {
      if (cancelled) return;
      setShader(() => mod.ContactDithering);
    });

    return () => {
      cancelled = true;
    };
  }, [Shader, shouldLoadShader]);

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative flex aspect-square w-[min(100%,18rem,42svh)] items-center justify-center overflow-hidden lg:w-[min(100%,22rem,48svh)]",
        className,
      )}
      aria-hidden="true"
    >
      {Shader ? (
        <Shader
          key={`${colorBack}-${colorFront}`}
          colorBack={colorBack}
          colorFront={colorFront}
          speed={speed}
        />
      ) : null}
      <span
        className="pointer-events-none relative z-10 font-sans text-[clamp(1.75rem,5vw,2.75rem)] font-semibold tracking-tight"
        style={{ color: labelColor }}
      >
        {label}
      </span>
    </div>
  );
}
