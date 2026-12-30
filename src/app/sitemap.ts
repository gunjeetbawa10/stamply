import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://stamply.co.uk";
  const routes = [
    "",
    "/create",
    "/features",
    "/how-it-works",
    "/pricing",
    "/sectors",
    "/roi",
    "/preston",
    "/join",
    "/faq",
    "/privacy",
    "/terms",
    "/cookies",
    "/refunds",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" || route === "/create" || route === "/pricing" ? 1 : 0.7,
  }));
}
