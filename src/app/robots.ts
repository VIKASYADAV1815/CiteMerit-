import type { MetadataRoute } from "next";

const SITE = "https://www.citemerit.com";

/* Every crawler, AI search included, may read the public site. Product, sign-in and API routes
   are private (they redirect or need sign-in), so they are kept out of crawls. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/auth/", "/dashboard", "/onboarding", "/audit", "/login", "/signup", "/admin"],
      },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
