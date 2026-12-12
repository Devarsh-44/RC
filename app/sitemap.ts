import type { MetadataRoute } from "next";
import { CASE_STUDIES } from "@/lib/studio-data";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/work`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/media`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/services`, changeFrequency: "yearly", priority: 0.8 },
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.7 },
    { url: `${SITE_URL}/start`, changeFrequency: "yearly", priority: 0.7 },
  ];
  const studies: MetadataRoute.Sitemap = CASE_STUDIES.map((s) => ({
    url: `${SITE_URL}/work/${s.slug}`,
    changeFrequency: "yearly",
    priority: 0.8,
  }));
  return [...pages, ...studies];
}
