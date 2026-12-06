import type { MetadataRoute } from "next";
import { site } from "@/lib/data";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/moi-zakazy", "/api/"],
      },
    ],
    sitemap: `${site.url}/sitemap.xml`,
    // Директиву Host Яндекс не поддерживает с 2018 года, поэтому её нет.
  };
}
