// Boost X entry program (Node 22+, standard library only).
// The entry itself is the X posts named in POSTS.json; this program
// validates that list and copies it to the output directory so the
// house can read exactly what was handed in.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const botDir =
  process.env.MAKEFUN_BOT_DIR ?? fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const postsPath = join(botDir, "POSTS.json");

const entry = JSON.parse(readFileSync(postsPath, "utf8")) as {
  posts: unknown;
};
if (!Array.isArray(entry.posts)) {
  throw new Error("POSTS.json must hold a posts array");
}
if (entry.posts.length < 1 || entry.posts.length > 4) {
  throw new Error(`expected between 1 and 4 posts, saw ${entry.posts.length}`);
}

const shape = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
const posts: string[] = [];
for (const post of entry.posts) {
  if (typeof post !== "string" || post !== post.trim() || !shape.test(post)) {
    throw new Error(`bad post address: ${String(post)}`);
  }
  posts.push(post);
}
if (new Set(posts).size !== posts.length) {
  throw new Error("post addresses must be distinct");
}
const handles = new Set(posts.map((post) => post.split("/")[3].toLowerCase()));
if (handles.size !== 1) {
  throw new Error("every post must come from the same X account");
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(postsPath, join(outputDir, "POSTS.json"));
posts.forEach((post, index) => console.log(`${index + 1}. ${post}`));
console.log(`${posts.length} post(s) entered.`);
