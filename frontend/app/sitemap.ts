import type { MetadataRoute } from "next";
import { publicRoutes, site } from "@/lib/data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return publicRoutes.map((route) => {
    // Сборка идёт с trailingSlash: false, поэтому в out/ лежат файлы вида uslugi.html.
    // Адрес со слешем на конце (uslugi/) такой сервер отдаёт как 404 — в карту
    // попадает та форма, которая реально открывается и совпадает с canonical.
    const path = route === "/" ? "/" : route.replace(/\/+$/, "");
    return {
      url: `${site.url}${path}`,
      lastModified,
      changeFrequency: route === "/" ? "weekly" : "monthly",
      priority: route === "/" ? 1 : 0.7,
    };
  });
}
