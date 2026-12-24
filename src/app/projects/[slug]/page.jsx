import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AnimatedBackground from "@/components/AnimatedBackground";
import Footer from "@/components/Footer";
import { GithubIcon } from "@/components/Icons";
import { siteConfig } from "@/data/config";
import { readContentOrSeed } from "@/lib/store";

export const revalidate = 3600;

async function getCaseStudies() {
  return (await readContentOrSeed("projects")).filter((p) => p.caseStudy);
}

export async function generateStaticParams() {
  return (await getCaseStudies()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = (await getCaseStudies()).find((p) => p.slug === decodeURIComponent(slug));
  if (!project) return {};
  const title = `${project.title} | ${siteConfig.name}`;
  const url = `/projects/${project.slug}`;
  return {
    title,
    description: project.desc,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description: project.desc,
      url,
      ...(project.image && { images: [{ url: project.image, width: 1280, height: 800 }] }),
    },
  };
}

function Block({ title, children }) {
  return (
    <section>
      <h2 className="text-2xl font-bold text-white tracking-tight mb-4">{title}</h2>
      {children}
    </section>
  );
}

export default async function CaseStudyPage({ params }) {
  const { slug } = await params;
  const projects = await getCaseStudies();
  const index = projects.findIndex((p) => p.slug === decodeURIComponent(slug));
  if (index === -1) notFound();

  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const { problem, solution, highlights } = project.caseStudy;

  return (
    <>
      <AnimatedBackground />
      <main className="flex-1 w-full max-w-4xl mx-auto px-6 md:px-10 py-12">
        <Link href="/#projects" className="inline-flex items-center gap-2 min-h-11 mb-8 text-[#9ca3af] hover:text-white transition-colors">
          <ArrowLeft size={18} aria-hidden="true" /> All projects
        </Link>

        <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter mb-5">{project.title}</h1>
        <p className="text-lg text-[#d1d5db] leading-relaxed mb-8">{project.desc}</p>

        <div className="flex flex-wrap gap-4 mb-10">
          {project.live && (
            <a href={project.live} target="_blank" rel="noopener noreferrer" className="btn-primary inline-flex items-center gap-2">
              Live demo <ExternalLink size={18} aria-hidden="true" />
            </a>
          )}
          {project.github && (
            <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn-ghost inline-flex items-center gap-2">
              <GithubIcon size={18} /> Source code
            </a>
          )}
        </div>

        {project.image && (
          <Image
            src={project.image}
            alt={`Screenshot of ${project.title}`}
            width={1280}
            height={800}
            priority
            sizes="(max-width: 896px) 100vw, 816px"
            className="w-full h-auto rounded-3xl border border-white/10 mb-14"
          />
        )}

        <div className="space-y-12 text-[#d1d5db] leading-relaxed text-lg">
          {problem && <Block title="The problem"><p>{problem}</p></Block>}
          {solution && <Block title="The solution"><p>{solution}</p></Block>}
          {highlights.length > 0 && (
            <Block title="How it works">
              <ul className="list-disc pl-5 space-y-3 marker:text-[#C800DF]">
                {highlights.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </Block>
          )}
          <Block title="Built with">
            <ul className="flex flex-wrap gap-2.5">
              {project.tech.map((t) => (
                <li key={t} className="text-sm font-semibold text-[#d1d5db] bg-white/[0.05] border border-white/10 px-3 py-1.5 rounded-lg">{t}</li>
              ))}
            </ul>
          </Block>
        </div>

        {next.slug !== project.slug && (
          <Link href={`/projects/${next.slug}`} className="group mt-16 pt-8 border-t border-white/10 flex items-center justify-between gap-4 text-white">
            <span>
              <span className="block text-sm text-[#9ca3af] mb-1">Next project</span>
              <span className="text-xl font-bold group-hover:text-[#C800DF] transition-colors">{next.title}</span>
            </span>
            <ArrowRight aria-hidden="true" />
          </Link>
        )}
      </main>
      <Footer />
    </>
  );
}
