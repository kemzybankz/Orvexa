// Offline validation and explicit draft-only import for Kloptic.
import { readFile, readdir, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const dir = path.join(root, "content", "editorial-library");
const argv = process.argv.slice(2);
const categories = ["Artificial Intelligence","Technology","Digital Safety","Business","Digital Life","Innovation"];
const fields = ["title","slug","excerpt","content","category","author","cover_image","featured","meta_title","meta_description","status","published_at","scheduled_at"];
const args = {};
for (const a of argv) {
  const [key,...v] = a.split("=");
  if (!["--preview","--apply","--batch","--site-url","--prompt","--start","--count"].includes(key) || key in args) throw Error("Unknown or duplicate option: "+key);
  args[key] = v.length ? v.join("=") : true;
}
const modes = ["--preview","--apply","--prompt"].filter(k=>k in args);
if (modes.length > 1 || modes.some(k=>args[k]!==true)) throw Error("Select one mode: --preview, --apply, or --prompt.");
const mode = modes[0] ?? "--preview";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const normal = s => s.toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const words = s => s.replace(/<[^>]+>/g," ").replace(/&[a-z#0-9]+;/gi," ").trim().split(/\s+/).filter(Boolean).length;
const chunk = (a,n) => Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,(i+1)*n));
function origin(value,label) {
  if(typeof value!=="string") throw Error("Provide "+label+" as an HTTPS origin.");
  const u=new URL(value);
  if(u.protocol!=="https:" || u.username || u.password || u.search || u.hash || u.pathname!=="/" || ["localhost","127.0.0.1"].includes(u.hostname)) throw Error("Invalid "+label+" HTTPS origin.");
  return u.origin;
}
async function main(){
  const plan=JSON.parse(await readFile(path.join(dir,"editorial-plan.json"),"utf8"));
  if(plan.length!==3000 || categories.some(c=>plan.filter(x=>x.category===c).length!==500) || new Set(plan.map(x=>x.id)).size!==3000 || new Set(plan.map(x=>x.slug)).size!==3000) throw Error("Invalid 3000-item plan.");
  const bySlug=new Map(plan.map(x=>[x.slug,x]));
  const files=(await readdir(path.join(dir,"batches"))).filter(f=>/^\d{3}\.json$/.test(f)).sort();
  const all=[]; const seen=new Set();const titles=new Set();const bodies=new Set();const paragraphs=new Set();
  for(const file of files){
    const rows=JSON.parse(await readFile(path.join(dir,"batches",file),"utf8"));
    if(!Array.isArray(rows)||rows.length<1||rows.length>50)throw Error("Batches must contain 1–50 completed records: "+file);
    for(const r of rows){
      const fail=m=>{throw Error(file+" / "+(r?.slug??"unknown")+": "+m)};
      if(!r||Object.keys(r).length!==fields.length||fields.some(k=>!Object.hasOwn(r,k)))fail("unexpected database fields");
      for(const k of ["title","slug","excerpt","content","category","author","meta_title","meta_description"]) if(typeof r[k]!=="string"||!r[k].trim())fail("invalid "+k);
      if(!slugPattern.test(r.slug)||seen.has(r.slug)||titles.has(normal(r.title)))fail("duplicate or invalid title/slug");
      const item=bySlug.get(r.slug);
      if(!item||item.category!==r.category||item.title!==r.title)fail("not an exact editorial plan match");
      if(!categories.includes(r.category)||r.author!=="Kloptic Editorial"||r.status!=="draft"||r.published_at!==null||r.scheduled_at!==null||r.featured!==false)fail("unsafe publication fields");
      if(!r.content.startsWith("<p>")||(r.content.match(/<h2>/g)||[]).length<3||words(r.content)<350||!/<a href="https:\/\/[^"]+">/.test(r.content))fail("incomplete article: need 350+ words, headings and HTTPS source");
      // Conservative allowed markup: no inline scripts, styles, embeds, images or arbitrary attributes.
      for(const tag of r.content.match(/<[^>]*>/g)??[]){
        if(!/^<\/?(?:p|h2|h3|ul|ol|li|strong|em|blockquote|code)>$/.test(tag)&&!/^<a href="https:\/\/[^"<>\s]+">$/.test(tag)&&tag!=="</a>")fail("unsupported HTML tag");
      }
      if(bodies.has(normal(r.content)))fail("duplicate article body");
      bodies.add(normal(r.content));seen.add(r.slug);titles.add(normal(r.title));
      for(const p of r.content.matchAll(/<p>(.*?)<\/p>/gs)){
        const n=normal(p[1]);
        if(words(p[1])>=30 && paragraphs.has(n))fail("repeated paragraph");
        if(words(p[1])>=30)paragraphs.add(n);
      }
      if(r.cover_image!==null){
        if(r.cover_image!=="/editorial-covers-library/"+r.slug+".webp")fail("unexpected cover path");
        await access(path.join(root,"public",r.cover_image.slice(1)));
      }
      all.push({file,r});
    }
  }
  const remaining=plan.filter(x=>!seen.has(x.slug));
  if(mode==="--prompt"){
    const start=Number(args["--start"]??1),count=Number(args["--count"]??6);
    if(!Number.isSafeInteger(start)||start<1||!Number.isSafeInteger(count)||count<1||count>12)throw Error("Use --start=1 and --count=1..12.");
    if(args["--batch"]||args["--site-url"])throw Error("Do not combine prompt and import options.");
    const selected=remaining.slice(start-1,start-1+count);
    console.log("Write original Kloptic editorial drafts for the following briefs. Return a JSON array only. Use the exact titles, slugs, and categories. Write 500–900 useful words per article, in distinct original prose, with practical examples and limitations. Verify claims and source URLs using authoritative sources; never invent citations or personal experiences. If sufficient research is not possible, omit that record. Avoid overlapping angles: compare the selected brief with the rest of the editorial plan. Each record must have the following exact fields, with content in safe HTML starting <p>, at least three <h2> headings, and at least one verified <a href=\"https://...\">source</a>. Use only p,h2,h3,ul,ol,li,strong,em,blockquote,code,a; no other attributes except href on a. No fabricated stats or publication dates. All drafts must be reviewed before publication.");
    console.log(JSON.stringify({schema:{title:"",slug:"",excerpt:"",content:"",category:"",author:"Kloptic Editorial",cover_image:null,featured:false,meta_title:"",meta_description:"",status:"draft",published_at:null,scheduled_at:null},briefs:selected},null,2));
    return;
  }
  if(args["--start"]||args["--count"])throw Error("Start/count are for prompt mode only.");
  const batch=args["--batch"];
  if(batch!==undefined && (typeof batch!=="string"||!/^\d{3}$/.test(batch)||!files.includes(batch+".json")))throw Error("Select an existing batch, e.g. --batch=001.");
  const chosen=all.filter(x=>!batch||x.file===batch+".json").map(x=>x.r);
  console.table(categories.map(category=>({category,planned:500,completed:all.filter(x=>x.r.category===category).length,selected:chosen.filter(x=>x.category===category).length})));
  console.log("Editorial plan: "+plan.length+"; completed drafts: "+all.length+"; unwritten briefs: "+remaining.length+"; selected: "+chosen.length);
  if(mode!=="--apply"){
    if(args["--site-url"])throw Error("--site-url is only for apply.");
    console.table(chosen.map(r=>({title:r.title,category:r.category,words:words(r.content),cover:r.cover_image?"yes":"no"})));
    console.log("PREVIEW ONLY: no database access or changes. Unwritten briefs cannot be imported.");
    return;
  }
  if(!batch)throw Error("For safety, --apply requires one explicit --batch=NNN.");
  if(!chosen.length)throw Error("No completed articles selected.");
  const site=origin(args["--site-url"],"site URL");
  const dbUrl=origin(process.env.NEXT_PUBLIC_SUPABASE_URL,"Supabase URL");
  const key=process.env.SUPABASE_SECRET_KEY;
  if(!key)throw Error("Missing SUPABASE_SECRET_KEY. Use your existing private .env.local.");
  const {createClient}=await import("@supabase/supabase-js");
  const db=createClient(dbUrl,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  console.log("Target database: "+new URL(dbUrl).hostname);
  const {data:active,error:ce}=await db.from("categories").select("name,slug").eq("active",true);
  if(ce)throw Error("Unable to verify active categories: "+ce.message);
  const activeNames=new Set((active??[]).map(c=>c.name));
  for(const r of chosen)if(!activeNames.has(r.category))throw Error("Category not active: "+r.category);
  // Scan existing titles/slugs in page-sized requests. No article bodies or sensitive data fetched.
  const existingSlugs=new Set(),existingTitles=new Set();
  for(let from=0;;from+=500){
    const {data,error}=await db.from("articles").select("id,slug,title").order("id",{ascending:true}).range(from,from+499);
    if(error)throw Error("Cannot check existing articles: "+error.message);
    for(const x of data??[]){existingSlugs.add(x.slug);if(x.title)existingTitles.add(normal(x.title));}
    if(!data?.length||data.length<500)break;
  }
  const pending=chosen.filter(r=>!existingSlugs.has(r.slug)&&!existingTitles.has(normal(r.title))).map(r=>({...r,cover_image:r.cover_image?new URL(r.cover_image,site).href:null}));
  console.log("Existing matching titles/slugs skipped: "+(chosen.length-pending.length));
  if(!pending.length){console.log("Nothing to import.");return;}
  // Confirm deployed cover paths before inserting records.
  for(const r of pending.filter(r=>r.cover_image)){
    const response=await fetch(r.cover_image,{method:"HEAD",redirect:"error",signal:AbortSignal.timeout(15000)});
    if(!response.ok||!response.headers.get("content-type")?.startsWith("image/"))throw Error("Cover not deployed yet: "+r.cover_image);
  }
  let inserted=0;
  for(const group of chunk(pending,25)){
    const {data,error}=await db.from("articles").upsert(group,{onConflict:"slug",ignoreDuplicates:true}).select("slug");
    if(error)throw Error("Insert failed after "+inserted+" reported inserts: "+error.message+". Check dashboard before rerunning the same batch.");
    inserted+=data?.length??0;
  }
  console.log("Inserted "+inserted+" unscheduled drafts. Existing slugs untouched. Review All articles > Draft before publication.");
}
main().catch(e=>{console.error("Stopped: "+e.message);process.exitCode=1;});
