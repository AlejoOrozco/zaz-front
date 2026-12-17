import type { MetadataRoute } from "next";
import { BUILD_PREVIEW_IMAGES, FOUNDER_PORTRAIT } from "@/lib/images";
import { absoluteUrl } from "@/lib/site";

const HOME_IMAGES = [
  FOUNDER_PORTRAIT.src,
  ...Object.values(BUILD_PREVIEW_IMAGES),
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: absoluteUrl("/"),
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
      images: HOME_IMAGES.map((path) => absoluteUrl(path)),
    },
    {
      url: absoluteUrl("/privacy"),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];
}
