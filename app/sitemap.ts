import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://developers.max-ai.name.ng";
  const paths = ["/", "/docs", "/documentation", "/docs/max-auth", "/docs/partner-integrations", "/docs/hosting-tools-webchat", "/llms.txt"];
  return paths.map((path) => ({
    url: base + path,
    lastModified: new Date("2026-12-04T00:00:00.000Z"),
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path.startsWith("/docs") ? 0.9 : 0.7
  }));
}
