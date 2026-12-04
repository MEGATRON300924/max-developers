import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: ["/", "/docs/", "/documentation", "/llms.txt"] }
    ],
    sitemap: "https://developers.max-ai.name.ng/sitemap.xml",
    host: "https://developers.max-ai.name.ng"
  };
}
