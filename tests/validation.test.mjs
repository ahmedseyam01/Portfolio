import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { parseMessage, parseProject, slugify } from "../src/lib/validation.js";

const project = { title: "My App", desc: "Text", tech: ["React"], accent: "#C800DF", github: "", live: "" };

test("messages keep only the known fields", () => {
  const { data } = parseMessage({ name: " Sara ", email: "sara@example.com", message: "Hi", status: "read", id: "1" });
  assert.deepEqual(data, { name: "Sara", email: "sara@example.com", message: "Hi" });
});

test("bad messages are refused", () => {
  const good = { name: "Sara", email: "sara@example.com", message: "Hi" };
  for (const bad of [null, {}, { ...good, email: "nope" }, { ...good, message: {} }, { ...good, message: "a".repeat(5001) }]) {
    assert.ok(parseMessage(bad).error);
  }
});

test("links must be http(s)", () => {
  assert.equal(parseProject({ ...project, live: "example.com" }).data.live, "https://example.com");
  assert.equal(parseProject({ ...project, live: "#" }).data.live, "");
  assert.ok(parseProject({ ...project, live: "javascript:alert(1)" }).error);
  assert.ok(parseProject({ ...project, image: "https://example.com/a.png" }).error);
});

test("an empty case study is dropped", () => {
  const { data } = parseProject({ ...project, caseStudy: { problem: "", solution: " ", highlights: [""] } });
  assert.equal("caseStudy" in data, false);
});

test("slugs work for Arabic titles", () => {
  assert.equal(slugify("E-Commerce (Cartivo)"), "e-commerce-cartivo");
  assert.equal(slugify("متجر إلكتروني"), "متجر-إلكتروني");
});

test("saving a bundled project from the dashboard does not change it", async () => {
  const projects = JSON.parse(await readFile(new URL("../src/data/projects.json", import.meta.url), "utf8"));
  assert.equal(new Set(projects.map((p) => p.slug)).size, projects.length);
  for (const p of projects) assert.deepEqual(parseProject(p).data, p);
});
