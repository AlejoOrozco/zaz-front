import type { NextConfig } from "next";
import { OPTIMIZED_IMAGE_QUALITY } from "./lib/images";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    // AVIF when the browser accepts it, WebP otherwise. Both are resized
    // to the widths below instead of shipping the original file.
    formats: ["image/avif", "image/webp"],
    qualities: [OPTIMIZED_IMAGE_QUALITY],
    // Portrait is 320px CSS. Previews top out near 605px.
    // These widths cover 1x, 2x, and 3x without jumping to 3840.
    deviceSizes: [1080, 1280, 1920],
    imageSizes: [256, 320, 480, 640, 750, 828, 960],
  },
  experimental: {
    optimizePackageImports: ["@paper-design/shaders-react"],
  },
};

export default nextConfig;
