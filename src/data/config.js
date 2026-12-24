export const siteConfig = {
  name: "Ahmed Seyam",
  fullName: "Ahmed Ehab Seyam",
  role: "Front-End Developer",
  featuredRole: "Junior Front-End Engineer",
  email: "ahmedehabsiam@gmail.com",
  phone: "01205298585",
  github: "https://github.com/ahmedseyam01",
  linkedin: "https://www.linkedin.com/in/ahmed-seyam-773225310",
  cv: "/ahmed-seyam-cv.pdf",
  description: "Transforming creative ideas into high-performance digital reality.",
  availableForWork: true,
};

// Vercel provides its production domain, so previews and the sitemap work
// there without setup. Set NEXT_PUBLIC_SITE_URL when using a custom domain.
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercelDomain ? `https://${vercelDomain}` : "http://localhost:3000");

export const seoConfig = {
  url: siteUrl.replace(/\/$/, ""),
  title: "Ahmed Seyam | Front-End Developer",
  description:
    "Portfolio of Ahmed Seyam, a Front-End Developer and Computer Science student building fast, responsive web apps with React and Next.js.",
  keywords: ["Front-End Developer", "React", "Next.js", "Web Development", "Ahmed Seyam"],
};
