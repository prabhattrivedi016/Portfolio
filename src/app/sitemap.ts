import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/** Add each new public page here. Login and dashboard stay out on purpose. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteConfig.url }];
}
