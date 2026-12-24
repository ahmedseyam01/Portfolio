"use client";

import { useState, useEffect } from "react";
import { FolderGit2, Plus, Trash2, Edit2, X } from "lucide-react";
import ErrorNote from "@/components/dashboard/ErrorNote";
import { adminFetch } from "@/components/dashboard/api";

const emptyForm = {
  title: "",
  desc: "",
  tech: "",
  accent: "#C800DF",
  github: "",
  live: "",
  image: "",
  featured: false,
  problem: "",
  solution: "",
  highlights: "",
};

const inputClass =
  "w-full bg-[#0a0a0a] border border-white/10 rounded-lg p-3 text-white focus:border-[#C800DF] outline-none transition-colors";

function toForm({ tech, caseStudy, ...project }) {
  return {
    ...emptyForm,
    ...project,
    tech: tech.join(", "),
    problem: caseStudy?.problem ?? "",
    solution: caseStudy?.solution ?? "",
    highlights: caseStudy?.highlights.join("\n") ?? "",
  };
}

function toProject({ tech, problem, solution, highlights, ...form }) {
  return {
    ...form,
    tech: tech.split(","),
    caseStudy: { problem, solution, highlights: highlights.split("\n") },
  };
}

export default function ManageProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editingSlug, setEditingSlug] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    adminFetch("/api/projects")
      .then(setProjects)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const setField = (e) => {
    const { name, type, checked, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const closeForm = () => {
    setIsAdding(false);
    setEditingSlug(null);
    setFormData(emptyForm);
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    const project = toProject(formData);
    try {
      const data = await adminFetch("/api/projects", editingSlug
        ? { method: "PATCH", body: { slug: editingSlug, project } }
        : { method: "POST", body: project });
      setProjects(data.projects);
      closeForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (project) => {
    setFormData(toForm(project));
    setEditingSlug(project.slug);
    setIsAdding(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async ({ slug, title }) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;
    setError("");
    try {
      const data = await adminFetch(`/api/projects?slug=${encodeURIComponent(slug)}`, { method: "DELETE" });
      setProjects(data.projects);
      if (editingSlug === slug) closeForm();
    } catch (err) {
      setError(err.message);
    }
  };

  const field = (name, label, props = {}) => {
    const { rows, ...rest } = props;
    const Tag = rows ? "textarea" : "input";
    return (
      <div>
        <label htmlFor={`project-${name}`} className="block text-sm text-[#9ca3af] mb-1">{label}</label>
        <Tag id={`project-${name}`} name={name} value={formData[name]} onChange={setField} rows={rows} className={inputClass} {...rest} />
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight mb-2 flex items-center gap-3">
            <FolderGit2 className="text-[#C800DF]" /> Projects
          </h1>
          <p className="text-[#9ca3af]">Manage your portfolio projects dynamically.</p>
        </div>
        <button 
          onClick={() => (isAdding ? closeForm() : setIsAdding(true))}
          className="btn-primary flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors text-white"
        >
          {isAdding ? <><X size={18} /> Cancel</> : <><Plus size={18} /> Add New Project</>}
        </button>
      </div>

      <ErrorNote message={error} />

      {isAdding && (
        <form onSubmit={handleSaveProject} className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 backdrop-blur-xl space-y-4">
          <h2 className="text-xl font-bold text-white mb-4">
            {editingSlug ? "Edit Project" : "Add Project Details"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {field("title", "Title", { required: true, maxLength: 100, placeholder: "e.g. Next.js Dashboard" })}
            <div>
              <label htmlFor="project-accent" className="block text-sm text-[#9ca3af] mb-1">Accent Color</label>
              <div className="flex gap-2">
                <input type="color" name="accent" aria-label="Pick accent color" value={formData.accent} onChange={setField} className="h-12 w-12 rounded cursor-pointer bg-transparent border-0" />
                <input required id="project-accent" name="accent" value={formData.accent} onChange={setField} className={`${inputClass} font-mono`} />
              </div>
            </div>
          </div>
          {field("desc", "Description", { required: true, rows: 4, maxLength: 1000, placeholder: "Brief project description" })}
          {field("tech", "Technologies (comma separated)", { required: true, placeholder: "React, Node.js, Tailwind" })}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {field("github", "GitHub URL", { placeholder: "https://github.com/..." })}
            {field("live", "Live URL", { placeholder: "https://..." })}
          </div>
          {field("image", "Screenshot path (a file inside the public folder)", { placeholder: "/projects/name.webp" })}
          <label className="flex items-center gap-3 min-h-11 text-white cursor-pointer w-fit">
            <input type="checkbox" name="featured" checked={formData.featured} onChange={setField} className="w-5 h-5 accent-[#C800DF]" />
            Show in the top row
          </label>
          <h3 className="text-lg font-bold text-white pt-2">Case study (optional)</h3>
          {field("problem", "The problem", { rows: 3, maxLength: 2000 })}
          {field("solution", "The solution", { rows: 3, maxLength: 2000 })}
          {field("highlights", "How it works (one point per line)", { rows: 5 })}
          <button type="submit" disabled={saving} className="w-full mt-4 bg-gradient-to-r from-[#C800DF] to-[#E60076] text-white font-bold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60">
            {saving ? "Saving..." : editingSlug ? "Save Changes" : "Save Project"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="text-center text-[#9ca3af] py-12">Loading projects...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {projects.map(project => (
            <div key={project.slug} className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all flex justify-between items-start group">
              <div className="flex-1">
                 <div className="flex items-center gap-3 mb-2">
                   <div className="w-3 h-3 rounded-full" style={{ backgroundColor: project.accent }} />
                   <h3 className="text-lg font-bold text-white">{project.title}</h3>
                 </div>
                 <p className="text-sm text-[#9ca3af] line-clamp-2 mb-3">{project.desc}</p>
                 <div className="flex gap-2 text-xs text-[#6b7280]">
                    {project.tech.slice(0, 3).join(', ')} {project.tech.length > 3 && '...'}
                 </div>
                 {(project.github || project.live) && (
                   <div className="mt-3 flex gap-3 text-xs">
                     {project.github && project.github !== '#' && <span className="text-[#C800DF]">GitHub Link Added</span>}
                     {project.live && project.live !== '#' && <span className="text-[#00b074]">Live Link Added</span>}
                   </div>
                 )}
              </div>
              <div className="flex gap-2 shrink-0 ml-4 opacity-100 lg:opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleEdit(project)}
                  className="p-2 text-[#9ca3af] hover:text-[#C800DF] hover:bg-[#C800DF]/10 rounded-lg transition-colors"
                  aria-label={`Edit ${project.title}`}
                >
                   <Edit2 size={18} />
                </button>
                <button 
                  onClick={() => handleDelete(project)}
                  className="p-2 text-[#9ca3af] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                  aria-label={`Delete ${project.title}`}
                >
                   <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
