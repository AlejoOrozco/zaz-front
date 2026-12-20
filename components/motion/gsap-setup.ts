import type { gsap as Gsap } from "gsap";

export type GsapInstance = typeof Gsap;

let gsapPromise: Promise<GsapInstance> | null = null;

export function loadGsap(): Promise<GsapInstance> {
  if (!gsapPromise) {
    gsapPromise = Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
    ]).then(([gsapModule, scrollTriggerModule]) => {
      const gsap = gsapModule.default;
      gsap.registerPlugin(scrollTriggerModule.ScrollTrigger);
      // Let ScrollTrigger filter toolbar resizes; a forced refresh interrupts touch scrolling.
      scrollTriggerModule.ScrollTrigger.config({ ignoreMobileResize: true });
      return gsap;
    });
  }

  return gsapPromise;
}
