"use client";

import { useEffect, type RefObject } from "react";
import { ensureGsap, prefersReducedMotion } from "@/components/motion/gsap-setup";
import type { Locale } from "@/components/shell/site-provider";

export function useScrollReveal(
  sectionRef: RefObject<HTMLElement | null>,
  selector: string,
  locale: Locale,
): void {
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const gsap = ensureGsap();
    const reduced = prefersReducedMotion();

    const ctx = gsap.context(() => {
      const parts = Array.from(section.querySelectorAll(selector));
      if (parts.length === 0) return;

      if (reduced) {
        gsap.set(parts, { clearProps: "all" });
        return;
      }

      gsap.from(parts, {
        opacity: 0,
        y: 20,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: section, start: "top 75%", once: true },
      });
    }, section);

    return () => ctx.revert();
  }, [locale, sectionRef, selector]);
}
