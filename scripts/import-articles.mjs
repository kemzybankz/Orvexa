// Kloptic editorial importer. Preview by default; database access only with --apply.
import { readFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
const siteArg = args.find(a => a.startsWith('--site-url='));
if (args.some(a => a !== '--apply' && a !== '--preview' && !a.startsWith('--site-url=')) || (args.includes('--apply') && args.includes('--preview')) || args.filter(a=>a.startsWith('--site-url=')).length > 1) {
  console.error('Usage: node [--env-file=.env.local] scripts/import-articles.mjs [--preview | --apply --site-url=https://your-domain]');
  process.exit(1);
}
const apply = args.includes('--apply');
const categories = new Set(['Digital Safety', 'Artificial Intelligence', 'Technology', 'Digital Life', 'Business', 'Innovation']);
const fields = ['title','slug','excerpt','content','category','author','cover_image','featured','meta_title','meta_description','status','published_at'];

async function main() {
  const rows = JSON.parse(await readFile(path.join(root,'content','articles.json'),'utf8'));
  const manifest = JSON.parse(await readFile(path.join(root,'content','article-manifest.json'),'utf8'));
  if (!Array.isArray(rows) || rows.length !== 30) throw new Error('Expected 30 article records.');
  const slugs = new Set();
  for (const r of rows) {
    if (Object.keys(r).length !== fields.length || fields.some(k => !Object.hasOwn(r,k))) throw new Error('Unexpected article schema.');
    for (const k of fields.filter(k=>!['published_at','featured'].includes(k))) if (typeof r[k] !== 'string' || !r[k].trim()) throw new Error(`Invalid ${k}.`);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.slug) || slugs.has(r.slug)) throw new Error(`Invalid or duplicate slug: ${r.slug}`);
    slugs.add(r.slug);
    if (!categories.has(r.category) || r.status !== 'draft' || r.published_at !== null || typeof r.featured !== 'boolean') throw new Error(`Unsafe article values: ${r.slug}`);
    if (!r.content.startsWith('<p>') || !r.content.includes('<h2>')) throw new Error(`Invalid content: ${r.slug}`);
    if (r.cover_image !== `/editorial-covers/${r.slug}.webp`) throw new Error(`Unexpected cover path: ${r.slug}`);
    await access(path.join(root, 'public', 'editorial-covers', `${r.slug}.webp`));
  }
  if (manifest.length !== rows.length || manifest.some((r,i)=>r.slug !== rows[i].slug)) throw new Error('Manifest does not match articles.');
  console.table(manifest.map(({number,title,category,words})=>({number,title,category,words})));
  console.log(`Validated ${rows.length} draft articles and cover files.`);
  if (!apply) {
    console.log('PREVIEW ONLY. No database connection and no changes.');
    console.log('To import: node --env-file=.env.local scripts/import-articles.mjs --apply --site-url=https://orvexa-umber.vercel.app');
    return;
  }
  if (!siteArg) throw new Error('Supply --site-url=https://your-live-domain so the existing admin editor accepts the cover URLs.');
  const site = new URL(siteArg.slice('--site-url='.length));
  if (site.protocol !== 'https:' || site.username || site.password || site.search || site.hash || site.pathname !== '/' || ['localhost','127.0.0.1'].includes(site.hostname)) throw new Error('Use the HTTPS origin of your deployed Kloptic website.');
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY. Use your existing local .env.local file.');
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.search || parsed.hash || parsed.pathname !== '/') throw new Error('Expected a trusted HTTPS Supabase project origin.');
  // Load Supabase only in apply mode, so offline preview needs no installed dependencies.
  const { createClient } = await import('@supabase/supabase-js');
  const db = createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  console.log(`Target database: ${parsed.hostname}`);
  const {data: active,error: categoryError} = await db.from('categories').select('name').eq('active',true);
  if (categoryError) throw new Error(`Could not verify active categories: ${categoryError.message}`);
  const activeNames = new Set((active??[]).map(c=>c.name));
  const missing = [...categories].filter(c=>!activeNames.has(c));
  if (missing.length) throw new Error(`No rows inserted. Missing/inactive categories: ${missing.join(', ')}. Activate matching categories in the admin dashboard first.`);
  const {data: existing,error: lookupError} = await db.from('articles').select('slug').in('slug',[...slugs]);
  if (lookupError) throw new Error(`Could not check existing articles: ${lookupError.message}`);
  const existingSlugs = new Set((existing??[]).map(r=>r.slug));
  const pending = rows.filter(r=>!existingSlugs.has(r.slug)).map(r=>({...r,cover_image:new URL(r.cover_image,site).href}));
  console.log(`${existingSlugs.size} existing slug(s) will be left untouched.`);
  if (!pending.length) {console.log('Nothing to insert.');return;}
  // One request; ignoreDuplicates protects existing slugs even if another writer inserts one concurrently.
  // Requires a UNIQUE constraint/index on articles.slug. Fail safely if not present; never overwrite.
  const {data: inserted,error: writeError} = await db.from('articles').upsert(pending,{onConflict:'slug',ignoreDuplicates:true}).select('slug');
  if (writeError) throw new Error(`Import did not report success: ${writeError.message}. Check the dashboard before retrying. A unique constraint on articles.slug is required.`);
  console.log(`Inserted ${inserted?.length??0} draft article(s); no existing articles were overwritten.`);
  console.log('Review articles in /admin/articles or /admin/drafts before publishing.');
}
main().catch(err=>{console.error(`Import stopped: ${err.message}`);process.exitCode=1;});
