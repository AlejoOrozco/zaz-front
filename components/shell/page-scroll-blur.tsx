"use client";

import type { JSX } from "react";
import { GradualBlur } from "@/components/motion/gradual-blur";

/**
 * Fixed edge blur while scrolling the page.
 * Keeps z-index below the header controls but above page content.
 */
export function PageScrollBlur(): JSX.Element {
  return (
    <>
      <GradualBlur
        target="page"
        position="top"
        height="3.25rem"
        strength={1.4}
        divCount={4}
        curve="bezier"
        opacity={1}
        zIndex={30}
      />
      <GradualBlur
        target="page"
        position="bottom"
        height="3.5rem"
        strength={1.45}
        divCount={4}
        curve="bezier"
        exponential
        opacity={1}
        zIndex={30}
      />
    </>
  );
}
