import type { NextConfig } from "next";
import { OPTIMIZED_IMAGE_QUALITY } from "./lib/images";

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.google.com https://www.gstatic.com https://www.recaptcha.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.gstatic.com https://www.google.com",
  "font-src 'self'",
  "connect-src 'self' https://www.google.com https://www.recaptcha.net",
  "frame-src https://www.google.com https://www.recaptcha.net https://recaptcha.google.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
];

const nextConfig: NextConfig = {
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: SECURITY_HEADERS,
      },
    ];
  },
  images: {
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
