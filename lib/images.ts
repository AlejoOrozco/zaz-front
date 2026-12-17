/** Matches `images.qualities` in next.config.ts. */
export const OPTIMIZED_IMAGE_QUALITY = 75;

/**
 * Portrait is painted at 320px. The build previews top out near 605px.
 * `next/image` turns these into the srcset widths the browser is allowed to pick.
 */
export const FOUNDER_PORTRAIT = {
  src: "/images/founder/alejandro.jpeg",
  sizes: "320px",
} as const;

export const BUILD_PREVIEW_SIZES =
  "(min-width: 1200px) 605px, (min-width: 1024px) 53vw, (min-width: 768px) calc(100vw - 4rem), calc(100vw - 3rem)";

export const BUILD_PREVIEW_IMAGES = {
  "animated-web-pages": "/images/what-we-build/animated-web-pages.webp",
  "web-pages": "/images/what-we-build/web-pages.webp",
  "landing-pages": "/images/what-we-build/landing-pages.webp",
  shops: "/images/what-we-build/shops.jpg",
  "mobile-apps": "/images/what-we-build/mobile-apps.jpg",
  "personalized-software": "/images/what-we-build/personalized-software.webp",
  "ai-agents": "/images/what-we-build/ai-agents.webp",
} as const;

export type BuildFeatureId = keyof typeof BUILD_PREVIEW_IMAGES;
