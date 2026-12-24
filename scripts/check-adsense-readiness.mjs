// Read-only public checks. No database credentials, writes, or Google account access.
const base = new URL(process.argv[2] || "https://klopticmedia.netlify.app");
if (!["https:", "http:"].includes(base.protocol)) throw Error("Use a website URL");
const origin = base.origin;
const expected = "google.com, pub-5538597986839023, DIRECT, f08c47fec0942fa0";
let failures = 0;
const report = (ok, label) => { console.log(`${ok ? "PASS" : "CHECK"}: ${label}`); if (!ok) failures++; };
async function get(path) {
  const url = new URL(path, origin);
  if (url.origin !== origin) throw Error("Off-site URL skipped");
  const response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: "follow" });
  return { response, body: await response.text() };
}
const attr = (tag, name) => tag?.match(new RegExp(`\\b${name}=["']([^"']*)["']`, "i"))?.[1];
async function page(path) {
  try {
    const {response, body} = await get(path);
    const tags = body.match(/<(?:meta|link)\b[^>]*>/gi) || [];
    const canonical = attr(tags.find(t => attr(t,"rel") === "canonical"),"href");
    const robot = attr(tags.find(t => attr(t,"name") === "robots"),"content") || "";
    const meta = attr(tags.find(t => attr(t,"name") === "google-adsense-account"),"content");
    const noindex = /noindex/i.test(robot) || /noindex/i.test(response.headers.get("x-robots-tag") || "");
    report(response.ok && new URL(response.url).origin === origin && !noindex && !!canonical && new URL(canonical, origin).origin === origin && meta === "ca-pub-5538597986839023", path + " (access, canonical host, indexing, verification)");
  } catch(e) { report(false, path + ": " + e.message); }
}
try {
  const {response,body} = await get("/ads.txt");
  report(response.ok && body.trim() === expected && (response.headers.get("content-type") || "").includes("text/plain"), "/ads.txt");
} catch(e) { report(false, "/ads.txt: " + e.message); }
try {
  const {response,body} = await get("/robots.txt");
  report(response.ok && /Allow:\s*\/\s*$/mi.test(body) && !/^Disallow:\s*\/\s*$/mi.test(body) && body.includes(origin + "/sitemap.xml"), "/robots.txt (basic public crawl rules)");
} catch(e) { report(false, "/robots.txt: " + e.message); }
let urls = [];
try {
  const {response,body} = await get("/sitemap.xml");
  urls = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replaceAll("&amp;", "&"));
  report(response.ok && urls.length > 0 && urls.every(u => new URL(u).origin === origin), `/sitemap.xml (${urls.length} URLs)`);
} catch(e) { report(false, "/sitemap.xml: " + e.message); }
const pages = new Set(["/", "/about", "/contact", "/privacy", "/terms", "/editorial-policy", ...urls.filter(u=>new URL(u).origin===origin)]);
// Sequential batches of three keep the request rate modest.
const list = [...pages];
for(let i=0;i<list.length;i+=3) await Promise.all(list.slice(i,i+3).map(page));
console.log(`\n${failures} checks need attention. This is not an AdSense approval or Google indexing test.`);
process.exitCode = failures ? 1 : 0;
