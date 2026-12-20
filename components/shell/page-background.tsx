"use client";

import type { JSX } from "react";
import dynamic from "next/dynamic";
import { useSite } from "@/components/shell/site-provider";

const StarsBackground = dynamic(() =>
  import("@/components/ui/stars-background").then((mod) => mod.StarsBackground),
);

export function PageBackground(): JSX.Element {
  const { theme } = useSite();

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh overflow-hidden bg-paper"
      aria-hidden="true"
    >
      {theme === "dark" ? <StarsBackground /> : null}
    </div>
  );
}
