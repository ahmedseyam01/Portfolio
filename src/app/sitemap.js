import { seoConfig } from "@/data/config";
import { readContentOrSeed } from "@/lib/store";

export const revalidate = 3600;

export default async function sitemap() {
  const projects = await readContentOrSeed("projects");
  return [
    { url: seoConfig.url, priority: 1 },
    ...projects
      .filter((p) => p.caseStudy)
      .map((p) => ({ url: `${seoConfig.url}/projects/${encodeURIComponent(p.slug)}`, priority: 0.7 })),
  ];
}
