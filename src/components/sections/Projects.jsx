"use client";

import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { GithubIcon } from "@/components/Icons";
import TypewriterHeading from "@/components/TypewriterHeading";

function ProjectCard({ project, index }) {
  const cardRef = useRef(null);
  const rectRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const handleMouseEnter = () => {
    if (cardRef.current) {
      rectRef.current = cardRef.current.getBoundingClientRect();
    }
  };

  const handleMouseMove = (e) => {
    if (!rectRef.current && cardRef.current) {
      rectRef.current = cardRef.current.getBoundingClientRect();
    }
    if (rectRef.current) {
      mouseX.set(e.clientX - rectRef.current.left);
      mouseY.set(e.clientY - rectRef.current.top);
    }
  };

  const handleMouseLeave = () => {
    rectRef.current = null;
    mouseX.set(0);
    mouseY.set(0);
  };

  const background = useMotionTemplate`radial-gradient(450px circle at ${mouseX}px ${mouseY}px, ${project.accent}10, transparent 80%)`;

  return <>
    <motion.article
      ref={cardRef}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group relative flex flex-col h-full p-8 rounded-3xl border border-white/10 bg-white/[0.03] overflow-hidden transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.05] hover:shadow-[0_20px_50px_rgba(200,0,223,0.12)]"
    >
      {/* Dynamic Hover Glow */}
      <motion.div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ background }}
      />

      {/* Border Top Highlight */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="relative z-10 flex-1 flex flex-col">
        {project.image ? (
          <div className="relative aspect-[16/10] -mx-8 -mt-8 mb-6 overflow-hidden border-b border-white/10">
            <Image
              src={project.image}
              alt={`Screenshot of ${project.title}`}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 600px"
              className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        ) : null}

        <div className="flex justify-between items-center gap-4 mb-4">
          <h3 className="text-2xl font-bold text-white tracking-tight">{project.title}</h3>

          <div className="flex gap-3 shrink-0">
            {project.github && (
              <motion.a
                whileHover={{ scale: 1.12, y: -2 }}
                whileTap={{ scale: 0.95 }}
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} GitHub repository`}
                className="w-11 h-11 flex items-center justify-center rounded-xl text-[#9ca3af] bg-white/[0.03] border border-white/5 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all duration-300"
              >
                <GithubIcon />
              </motion.a>
            )}
            {project.live && (
              <motion.a
                whileHover={{ scale: 1.12, y: -2 }}
                whileTap={{ scale: 0.95 }}
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} Live Demo`}
                className="w-11 h-11 flex items-center justify-center rounded-xl text-[#9ca3af] bg-white/[0.03] border border-white/5 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all duration-300"
              >
                <ExternalLink size={20} />
              </motion.a>
            )}
          </div>
        </div>

        <p className="text-[#9ca3af] text-sm leading-relaxed mb-8 flex-1 group-hover:text-[#d1d5db] transition-colors">
          {project.desc}
        </p>

        <div className="flex flex-wrap gap-2.5 mt-auto">
          {project.tech.map((t) => (
            <motion.span
              key={t}
              whileHover={{ y: -2, scale: 1.05 }}
              className="text-[11px] font-bold uppercase tracking-wider text-[#9ca3af] bg-white/[0.05] border border-white/5 px-3 py-1.5 rounded-lg group-hover:border-white/10 group-hover:text-white transition-all cursor-default"
            >
              {t}
            </motion.span>
          ))}
        </div>

        {project.caseStudy && (
          <Link
            href={`/projects/${project.slug}`}
            className="mt-6 inline-flex items-center gap-2 min-h-11 w-fit text-sm font-bold text-white hover:text-[#C800DF] transition-colors"
          >
            Read case study<span className="sr-only">: {project.title}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
    </motion.article>
  </>;
}

export default function Projects({ projects }) {
  const featured = projects.filter((p) => p.featured);
  const others = projects.filter((p) => !p.featured);

  return <>
    <section id="projects" className="py-24">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          className="mb-16"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-[1px] bg-[#C800DF]" />
            <span className="font-mono text-xs text-[#C800DF] tracking-[0.3em] uppercase">Showcase</span>
          </div>
          <TypewriterHeading text="Featured" gradientText="Projects" className="text-4xl md:text-6xl font-black text-white tracking-tighter" />
        </motion.div>

        {featured.length > 0 && (
          <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 ${featured.length % 2 ? "lg:grid-cols-3" : ""}`}>
            {featured.map((project, i) => (
              <ProjectCard key={project.slug} project={project} index={i} />
            ))}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {others.map((project, i) => (
            <ProjectCard key={project.slug} project={project} index={i} />
          ))}
        </div>
      </div>
    </section>
  </>;
}