import { promises as fs } from "node:fs";
import path from "node:path";
import seedProjects from "@/data/projects.json";
import seedSkills from "@/data/skills.json";
import { hasRedis, redis } from "@/lib/redis";

// With Redis configured everything lives there. Without it, data is kept in local
// files, which is meant for development: hosts like Vercel have a read-only disk.
export const canPersist = hasRedis || !process.env.VERCEL;

const seeds = { projects: seedProjects, skills: seedSkills };
const contentFiles = {
  projects: path.join(process.cwd(), "src", "data", "projects.json"),
  skills: path.join(process.cwd(), "src", "data", "skills.json"),
};
// Visitor messages are private, so this folder is git-ignored.
const messagesFile = path.join(process.cwd(), ".data", "messages.json");

async function readFile(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return fallback;
    throw error;
  }
}

async function writeFile(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

/** @param {"projects" | "skills"} name */
export async function readContent(name) {
  if (hasRedis) {
    const saved = await redis("GET", `portfolio:${name}`);
    return saved ? JSON.parse(saved) : seeds[name];
  }
  return readFile(contentFiles[name], seeds[name]);
}

/** Same as readContent, but public pages fall back to the bundled content. */
export async function readContentOrSeed(name) {
  try {
    return await readContent(name);
  } catch (error) {
    console.error(`[store] Using bundled ${name}:`, error);
    return seeds[name];
  }
}

export async function writeContent(name, value) {
  if (hasRedis) return redis("SET", `portfolio:${name}`, JSON.stringify(value));
  return writeFile(contentFiles[name], value);
}

const MESSAGES_KEY = "portfolio:messages";

export async function listMessages() {
  if (!hasRedis) return readFile(messagesFile, []);
  const rows = (await redis("HVALS", MESSAGES_KEY)) ?? [];
  return rows.map((row) => JSON.parse(row)).sort((a, b) => b.date.localeCompare(a.date));
}

export async function addMessage(message) {
  if (hasRedis) return redis("HSET", MESSAGES_KEY, message.id, JSON.stringify(message));
  return writeFile(messagesFile, [message, ...(await listMessages())]);
}

/** Returns false when the message does not exist. */
export async function setMessageStatus(id, status) {
  if (hasRedis) {
    const saved = await redis("HGET", MESSAGES_KEY, id);
    if (!saved) return false;
    await redis("HSET", MESSAGES_KEY, id, JSON.stringify({ ...JSON.parse(saved), status }));
    return true;
  }
  const messages = await listMessages();
  if (!messages.some((m) => m.id === id)) return false;
  await writeFile(messagesFile, messages.map((m) => (m.id === id ? { ...m, status } : m)));
  return true;
}

/** Returns false when the message does not exist. */
export async function deleteMessage(id) {
  if (hasRedis) return (await redis("HDEL", MESSAGES_KEY, id)) > 0;
  const messages = await listMessages();
  const rest = messages.filter((m) => m.id !== id);
  if (rest.length === messages.length) return false;
  await writeFile(messagesFile, rest);
  return true;
}
