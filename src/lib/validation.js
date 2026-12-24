const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HEX_COLOR = /^#[0-9a-f]{6}$/i;

const text = (value, max) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const fail = (error) => ({ error });

/** Keeps only the known fields of a contact message. */
export function parseMessage(body) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";

  if (!name || !email || !message) return fail("Please fill in all fields");
  if (name.length > 100) return fail("Name is too long");
  if (email.length > 200 || !EMAIL.test(email)) return fail("Please enter a valid email");
  if (message.length > 5000) return fail("Message is too long");

  return { data: { name, email, message } };
}

/** Returns "" for an empty link, null for a link that is not http(s). */
function parseLink(value) {
  let link = text(value, 500);
  if (!link || link === "#") return "";
  if (!/^[a-z][a-z\d+.-]*:/i.test(link)) link = `https://${link}`;
  try {
    const url = new URL(link);
    return ["http:", "https:"].includes(url.protocol) ? link : null;
  } catch {
    return null;
  }
}

export function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

export function parseProject(body) {
  const title = text(body?.title, 100);
  const desc = text(body?.desc, 1000);
  const tech = Array.isArray(body?.tech)
    ? [...new Set(body.tech.map((t) => text(t, 40)).filter(Boolean))].slice(0, 20)
    : [];
  const github = parseLink(body?.github);
  const live = parseLink(body?.live);
  const image = text(body?.image, 300);

  if (!title || !desc) return fail("Title and description are required");
  if (!slugify(title)) return fail("Title needs at least one letter or number");
  if (!tech.length) return fail("Add at least one technology");
  if (!HEX_COLOR.test(body?.accent ?? "")) return fail("Accent must be a color like #C800DF");
  if (github === null || live === null) return fail("Links must start with http:// or https://");
  // next/image only serves files from /public here.
  if (image && !/^\/(?!\/)[\w./-]+$/.test(image)) return fail("Image must be a path like /projects/name.webp");

  const project = { slug: slugify(text(body?.slug, 100) || title), title, desc, tech, accent: body.accent, github, live };
  if (image) project.image = image;
  if (body.featured === true) project.featured = true;

  const study = body.caseStudy;
  if (study && typeof study === "object") {
    const highlights = Array.isArray(study.highlights)
      ? study.highlights.map((h) => text(h, 400)).filter(Boolean).slice(0, 12)
      : [];
    const problem = text(study.problem, 2000);
    const solution = text(study.solution, 2000);
    if (problem || solution || highlights.length) {
      project.caseStudy = { problem, solution, highlights };
    }
  }
  return { data: project };
}
