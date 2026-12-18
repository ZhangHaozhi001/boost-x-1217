// Boost X 1217 entry: check the four post links and stage them.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const sourceFile = join(sourceDir, "POSTS.json");
const data = JSON.parse(readFileSync(sourceFile, "utf8")) as {
  posts?: unknown;
};
const list = data.posts;
if (!Array.isArray(list) || list.length < 1 || list.length > 4) {
  throw new Error("POSTS.json must hold between one and four links");
}
const unique = new Set<string>();
let owner = "";
for (const item of list) {
  if (typeof item !== "string") throw new Error("each link must be text");
  const hit = item.match(
    /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/,
  );
  if (!hit) throw new Error("invalid post link: " + item);
  if (unique.has(item)) throw new Error("duplicate post link: " + item);
  unique.add(item);
  const handle = hit[1].toLowerCase();
  if (owner === "") owner = handle;
  else if (handle !== owner) throw new Error("posts must share one account");
}
mkdirSync(targetDir, { recursive: true });
copyFileSync(sourceFile, join(targetDir, "POSTS.json"));
console.log("staged " + list.length + " posts for @" + owner);
