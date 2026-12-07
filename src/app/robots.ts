import type { MetadataRoute } from "next";
import { parseClientEnv } from "@/config/env";

export default function robots(): MetadataRoute.Robots {
  const { NEXT_PUBLIC_APP_URL } = parseClientEnv();
  const base = NEXT_PUBLIC_APP_URL.replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/learn",
          "/about",
          "/privacy",
          "/report",
          "/intelligence",
        ],
        disallow: ["/admin", "/api/", "/dashboard", "/results/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
