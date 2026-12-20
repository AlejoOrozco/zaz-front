"use client";

import { useEffect, type DependencyList } from "react";
import { loadGsap, type GsapInstance } from "@/components/motion/gsap-setup";

export function useGsapEffect(
  setup: (gsap: GsapInstance) => void | (() => void),
  deps: DependencyList,
): void {
  useEffect(() => {
    let cancelled = false;
    let cleanup: void | (() => void);

    void loadGsap().then((gsap) => {
      if (cancelled) return;
      cleanup = setup(gsap);
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
    // The caller owns the dependency list, matching useEffect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
