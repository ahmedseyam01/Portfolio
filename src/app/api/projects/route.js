import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { adminOnly, jsonError } from "@/lib/api";
import { readContent, writeContent } from "@/lib/store";
import { parseProject } from "@/lib/validation";

export const dynamic = "force-dynamic";

async function save(projects, status = 200) {
  await writeContent("projects", projects);
  revalidatePath("/", "layout");
  return NextResponse.json({ projects }, { status });
}

const isTaken = (projects, project) =>
  projects.some((p) => p.slug === project.slug || p.title === project.title);

export const GET = adminOnly(async () => NextResponse.json(await readContent("projects")), { writes: false });

export const POST = adminOnly(async (request) => {
  const { data, error } = parseProject(await request.json());
  if (error) return jsonError(error, 400);
  const projects = await readContent("projects");
  if (isTaken(projects, data)) return jsonError("A project with this title already exists", 409);
  return save([...projects, data], 201);
});

export const PATCH = adminOnly(async (request) => {
  const { slug, project } = await request.json();
  const { data, error } = parseProject({ ...project, slug });
  if (error) return jsonError(error, 400);
  const projects = await readContent("projects");
  if (!projects.some((p) => p.slug === slug)) return jsonError("Project not found", 404);
  if (isTaken(projects.filter((p) => p.slug !== slug), data)) {
    return jsonError("A project with this title already exists", 409);
  }
  return save(projects.map((p) => (p.slug === slug ? data : p)));
});

export const DELETE = adminOnly(async (request) => {
  const slug = new URL(request.url).searchParams.get("slug");
  const projects = await readContent("projects");
  const rest = projects.filter((p) => p.slug !== slug);
  if (rest.length === projects.length) return jsonError("Project not found", 404);
  return save(rest);
});
