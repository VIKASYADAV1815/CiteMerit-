import type { MetadataRoute } from "next";

/* Public pages only. Add new public pages (comparison pages, privacy, terms) here as they ship. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://www.citemerit.com/",
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
