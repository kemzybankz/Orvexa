// Kloptic draft-only reader-first batch. Does not update or publish existing articles.
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../',import.meta.url));
const file = path.join(root,'content/search-driven-2027/drafts.json');
const site = 'https://klopticmedia.netlify.app';
const modes = process.argv.slice(2);
if(modes.length!==1 || !['--preview','--check','--apply'].includes(modes[0])) {
  console.error('Choose exactly one: --preview, --check, --apply'); process.exit(1);
}
const mode=modes[0];
const fields=['title','slug','excerpt','content','category','author','cover_image','featured','meta_title','meta_description','status','published_at','scheduled_at'];
const cats=['Artificial Intelligence','Technology','Digital Safety','Business','Digital Life','Innovation'];
const norm=s=>s.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const stop=new Set(['a','an','the','how','to','and','of','in','on','with','your','you','for','what','is','it','from','why','before','after','can','do','does','when']);
const tokens=s=>new Set(norm(s).split(' ').filter(t=>t&&!stop.has(t)));
function similarity(a,b) {
  const x=tokens(a),y=tokens(b);const n=[...x].filter(t=>y.has(t)).length;
  return {common:n,ratio:n/Math.max(1,new Set([...x,...y]).size)};
}
const words=s=>s.replace(/<[^>]+>/g,' ').trim().split(/\s+/).filter(Boolean).length;
async function run(){
  const rows=JSON.parse(await readFile(file,'utf8'));
  if(!Array.isArray(rows)||rows.length!==20)throw Error('Expected 20 rows.');
  const slugs=new Set(),titles=new Set(),body=new Set(),paragraphs=new Set(),assets=new Map();
  for(const r of rows){
    if(Object.keys(r).length!==fields.length||fields.some(k=>!Object.hasOwn(r,k)))throw Error('Unexpected fields');
    for(const k of ['title','slug','excerpt','content','meta_title','meta_description'])if(typeof r[k]!=='string'||!r[k].trim())throw Error('Missing '+k);
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.slug)||slugs.has(r.slug)||titles.has(norm(r.title))||body.has(norm(r.content)))throw Error('Duplicate or invalid row: '+r.slug);
    if(!cats.includes(r.category)||r.author!=='Kloptic Editorial'||r.status!=='draft'||r.featured!==false||r.published_at!==null||r.scheduled_at!==null)throw Error('Unsafe publication fields: '+r.slug);
    if(words(r.content)<350||!r.content.startsWith('<p>')||(r.content.match(/<h2>/g)||[]).length<3||r.meta_description.length>160||r.meta_title.length>60)throw Error('Incomplete draft: '+r.slug);
    for(const tag of r.content.match(/<[^>]*>/g)||[]){
      if(!/^<\/?(?:p|h2|h3|ul|ol|li|strong|em|blockquote|code)>$/.test(tag)&&!/^<a href="https:\/\/[^"<>\s]+">$/.test(tag)&&tag!=='</a>')throw Error('Unsupported markup: '+r.slug);
    }
    for(const p of r.content.matchAll(/<p>(.*?)<\/p>/gs)){
      const n=norm(p[1]);if(words(p[1])>=30&&paragraphs.has(n))throw Error('Repeated paragraph: '+r.slug);
      if(words(p[1])>=30)paragraphs.add(n);
    }
    slugs.add(r.slug);titles.add(norm(r.title));body.add(norm(r.content));
    if(r.cover_image!=='/editorial-covers-search-2027/'+r.slug+'.webp')throw Error('Unexpected cover path');
    assets.set(r.cover_image,'image/');
    for(const m of r.content.matchAll(/href="(https:\/\/klopticmedia\.netlify\.app\/reader-resources\/search-driven-2027\/[a-z0-9-]+\.csv)"/g)){
      assets.set(new URL(m[1]).pathname,'csv');
    }
  }
  for(const p of assets.keys()) await access(path.join(root,'public',p.slice(1)));
  console.table(rows.map(r=>({slug:r.slug,category:r.category,words:words(r.content)})));
  console.log('Validated '+rows.length+' drafts and '+assets.size+' local assets.');
  if(mode==='--preview'){console.log('PREVIEW ONLY — no database access or changes.');return;}
  const dbUrl=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SECRET_KEY;
  if(!dbUrl||!key)throw Error('Supply the existing private .env.local with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY.');
  const u=new URL(dbUrl);
  if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.pathname!=='/')throw Error('Invalid database origin.');
  const {createClient}=await import('@supabase/supabase-js');
  const db=createClient(u.origin,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  const {data:categories,error:ce}=await db.from('categories').select('name').eq('active',true);
  if(ce)throw Error('Unable to check active categories.');
  const active=new Set((categories??[]).map(c=>c.name));
  for(const r of rows)if(!active.has(r.category))throw Error('Category not active: '+r.category);
  const existing=[];
  for(let from=0;;from+=500) {
    const {data,error}=await db.from('articles').select('id,slug,title').order('id',{ascending:true}).range(from,from+499);
    if(error)throw Error('Unable to scan existing slugs and titles.');
    existing.push(...(data??[]));if(!data||data.length<500)break;
  }
  const pending=[],skips=[];
  for (const r of rows) {
    const exact=existing.find(x=>x.slug===r.slug||norm(x.title??'')===norm(r.title));
    if(exact){skips.push({draft:r.slug,existing:exact.slug,reason:'Exact title/slug — not inserted'});continue;}
    const close=existing.find(x=>{const s=similarity(r.title,x.title??'');return s.common>=3&&s.ratio>=0.65;});
    if(close){skips.push({draft:r.slug,existing:close.slug,reason:'Similar title — review manually'});continue;}
    pending.push({...r,cover_image:new URL(r.cover_image,site).href});
  }
  console.table(skips);
  console.log('Existing records scanned: '+existing.length+'; eligible new drafts: '+pending.length+'; skipped: '+skips.length);
  if(mode==='--check'){console.log('READ ONLY — no database changes. Review potential matches before import.');return;}
  if(!pending.length){console.log('Nothing to insert.');return;}
  // Check all local graphics and resources publicly accessible before database insert.
  for(const [p,type] of assets){
    const response=await fetch(new URL(p,site),{method:'HEAD',redirect:'error',signal:AbortSignal.timeout(15000)});
    const ct=(response.headers.get('content-type')??'').toLowerCase();
    if(!response.ok|| (type==='image/'?!ct.startsWith('image/'): !(ct.includes('csv')||ct.includes('octet-stream')||ct.includes('text/plain')||ct.includes('ms-excel'))))throw Error('Asset missing or wrong type: '+p+' ('+response.status+')');
  }
  const {data,error}=await db.from('articles').upsert(pending,{onConflict:'slug',ignoreDuplicates:true}).select('slug');
  if(error)throw Error('Draft insertion returned an error. Check the dashboard before retrying.');
  console.table((data??[]).map(r=>({inserted:r.slug})));
  console.log('Inserted '+(data??[]).length+' unscheduled drafts. Existing records not updated.');
}
run().catch(e=>{console.error('STOPPED: '+e.message);process.exitCode=1;});
