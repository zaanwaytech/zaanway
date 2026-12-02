import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard/", "/api/", "/onboarding", "/login", "/signup"],
      },
    ],
    sitemap: "https://www.fixvil.com/sitemap.xml",
    host: "https://www.fixvil.com",
  };
}
