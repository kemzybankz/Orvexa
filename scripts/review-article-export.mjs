// Accept a JSON array exported from articles, or a local editorial batch. Never writes the DB.
import { readFileSync } from "node:fs";
const files = process.argv.slice(2);
if (!files.length) { console.error("Usage: node scripts/review-article-export.mjs path-to-articles.json [more.json ...]"); process.exit(2); }
const records = files.flatMap(f => {
  const v = JSON.parse(readFileSync(f,"utf8"));
  if (!Array.isArray(v)) throw Error("Expected a JSON array: " + f);
  return v;
});
const clean = t => String(t || "").replace(/<[^>]*>/g," ").replace(/&[\w#]+;/g," ").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const seen = {title:new Map(), slug:new Map(), content:new Map()};
const results = records.map((r,i) => {
  const flags = [];
  for (const field of Object.keys(seen)) {
    const value = clean(r[field]);
    if (!value) flags.push("Missing "+field);
    else if (seen[field].has(value)) flags.push("Exact "+field+" overlap with "+seen[field].get(value));
    else seen[field].set(value,r.slug || i);
  }
  const words = clean(r.content).split(/\s+/).filter(Boolean).length;
  if (!r.cover_image) flags.push("No cover image assigned");
  if (!r.author) flags.push("No author");
  if (!/https?:\/\//i.test(r.content || "")) flags.push("No visible source URL detected; review references");
  if (words < 400) flags.push("Shorter than 400 words: manually assess completeness (not a Google threshold)");
  return {slug:r.slug, title:r.title, status:r.status, words, flags};
});
console.log(JSON.stringify({total:results.length, review:results.filter(r=>r.flags.length), note:"Automated flags are review prompts, not policy violations. Check facts, source links, permissions, topical overlap and useful firsthand evidence manually."},null,2));
