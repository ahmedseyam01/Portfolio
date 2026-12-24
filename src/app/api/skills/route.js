import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { adminOnly, jsonError } from "@/lib/api";
import { readContent, writeContent } from "@/lib/store";

export const dynamic = "force-dynamic";

async function updateCategory(id, change) {
  const categories = await readContent("skills");
  if (!categories.some((c) => c.id === id)) return jsonError("Category not found", 404);
  const next = categories.map((c) => (c.id === id ? { ...c, skills: change(c.skills) } : c));
  await writeContent("skills", next);
  revalidatePath("/");
  return NextResponse.json({ categories: next });
}

export const GET = adminOnly(async () => NextResponse.json(await readContent("skills")), { writes: false });

export const POST = adminOnly(async (request) => {
  const { id, newSkill } = await request.json();
  const skill = typeof newSkill === "string" ? newSkill.trim().slice(0, 40) : "";
  if (!skill) return jsonError("Skill name is required", 400);
  return updateCategory(id, (skills) => (skills.includes(skill) ? skills : [...skills, skill]));
});

export const DELETE = adminOnly(async (request) => {
  const params = new URL(request.url).searchParams;
  const skill = params.get("skill");
  if (!skill) return jsonError("Skill name is required", 400);
  return updateCategory(params.get("id"), (skills) => skills.filter((s) => s !== skill));
});
