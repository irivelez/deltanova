import type { MetadataRoute } from "next";
import { pages } from "@/components/landing/pages";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...Object.values(pages).flatMap((page) => [page.es[0], page.en[0]]),
    "/privacy",
  ].map((path) => ({ url: "https://deltanova.io" + path }));
}
