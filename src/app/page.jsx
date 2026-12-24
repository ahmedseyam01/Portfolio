import AnimatedBackground from "@/components/AnimatedBackground";
import Footer from "@/components/Footer";
import LoadingScreen from "@/components/LoadingScreen";
import MotionProvider from "@/components/MotionProvider";
import Navbar from "@/components/Navbar";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Education from "@/components/sections/Education";
import Hero from "@/components/sections/Hero";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import { seoConfig, siteConfig } from "@/data/config";
import { education } from "@/data/education";
import { readContentOrSeed } from "@/lib/store";

// Dashboard edits refresh the page right away; this is only a safety net.
export const revalidate = 3600;

export const metadata = { alternates: { canonical: "/" } };

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteConfig.fullName,
  alternateName: siteConfig.name,
  jobTitle: siteConfig.role,
  url: seoConfig.url,
  sameAs: [siteConfig.github, siteConfig.linkedin],
  affiliation: { "@type": "CollegeOrUniversity", name: education.school },
};

// The page renders right away; the loading screen is only a short overlay on
// top instead of blocking the whole page.
export default async function Home() {
  const [projects, skills] = await Promise.all([
    readContentOrSeed("projects"),
    readContentOrSeed("skills"),
  ]);

  return (
    <MotionProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      <LoadingScreen />

      <AnimatedBackground />
      <Navbar />

      <main id="main-content" className="flex min-h-screen flex-col w-full overflow-x-clip">
        <Hero />
        <About />
        <Education />
        <Skills categories={skills} />
        <Projects projects={projects} />
        <Contact />
      </main>

      <Footer />
    </MotionProvider>
  );
}
