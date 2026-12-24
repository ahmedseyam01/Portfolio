import { seoConfig } from "@/data/config";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard"] },
    sitemap: `${seoConfig.url}/sitemap.xml`,
  };
}
