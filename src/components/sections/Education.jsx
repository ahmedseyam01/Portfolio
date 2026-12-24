"use client";

import { motion } from "framer-motion";
import { Award, GraduationCap } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import TypewriterHeading from "@/components/TypewriterHeading";
import { certifications, education } from "@/data/education";

export default function Education() {
  return (
    <section id="education" className="py-24">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          className="mb-16"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-[1px] bg-[#C800DF]" />
            <span className="font-mono text-xs text-[#C800DF] tracking-[0.3em] uppercase">Background</span>
          </div>
          <TypewriterHeading text="My" gradientText="Education" className="text-4xl md:text-6xl font-black text-white tracking-tighter" />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <GlassCard className="lg:col-span-5 p-8 md:p-10 flex flex-col justify-center">
            <GraduationCap size={40} className="text-[#C800DF] mb-6" aria-hidden="true" />
            <h3 className="text-2xl font-bold text-white tracking-tight mb-2">{education.school}</h3>
            <p className="text-[#d1d5db] text-lg mb-6">{education.degree}</p>
            <p className="text-[#9ca3af]">{education.detail}</p>
            <p className="text-[#9ca3af]">{education.period}</p>
          </GlassCard>

          <ul className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6" aria-label="Certifications">
            {certifications.map((cert, i) => (
              <li key={cert.title}>
                <GlassCard delay={i * 0.08} className="p-8 h-full">
                  <Award size={24} className="text-[#C800DF] mb-5" aria-hidden="true" />
                  <h3 className="text-white text-lg font-bold mb-2 tracking-tight">{cert.title}</h3>
                  <p className="text-[#9ca3af] text-sm leading-relaxed">{cert.issuer}</p>
                  <p className="text-[#9ca3af] text-sm font-mono mt-3">{cert.detail}</p>
                </GlassCard>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
