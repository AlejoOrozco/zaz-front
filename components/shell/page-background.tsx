"use client";

import type { JSX } from "react";
import { StarsBackground } from "@/components/ui/stars-background";
import { useSite } from "@/components/shell/site-provider";

export function PageBackground(): JSX.Element {
  const { theme } = useSite();

  // Size for the largest viewport so toolbar movement never regenerates the stars.
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh overflow-hidden bg-paper"
      aria-hidden="true"
    >
      {theme === "dark" ? <StarsBackground /> : null}
    </div>
  );
}
