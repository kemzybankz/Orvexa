import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "../../../components/public/SiteHeader";
import ToolWidget from "../../../components/tools/ToolWidget";
import { ToolCard } from "../../../components/tools/ToolCards";
import { tools, getTool } from "../../../lib/tool-catalog";
import { getPublicSettings } from "../../../lib/public-settings";
import { createPublicClient } from "../../../lib/supabase/public";
import { absoluteUrl, getRobots } from "../../../lib/seo";
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const tool=getTool((await params).slug);
 if(!tool)return {title:"Tool not found | Kloptic",robots:{index:false,follow:false}};
 return {title:tool.name+" | Kloptic Tools",description:tool.description,alternates:{canonical:absoluteUrl("/tools/"+tool.slug)},robots:getRobots()};
}
export default async function ToolPage({params}:Props){
 const tool=getTool((await params).slug);if(!tool)notFound();
 const settings=await getPublicSettings();
 let relatedArticle: string | undefined;
 if ("article" in tool) {
  try {
   const {data} = await createPublicClient().from("articles").select("slug").eq("slug",tool.article).eq("status","published").maybeSingle();
   relatedArticle=data?.slug;
  } catch { /* Do not link to unpublished or unavailable articles. */ }
 }
 return <div className="kloptic-public kt-page"><SiteHeader settings={settings}/><main className="kt-wrap"><nav className="kt-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/tools">Tools</Link><span aria-hidden="true">/</span><span>{tool.name}</span></nav><header className="kt-hero kt-detail"><p className="kt-category">{tool.group}</p><h1>{tool.name}</h1><p>{tool.description}</p></header><div className="kt-detail-grid"><section className="kt-widget" aria-label={tool.name}><ToolWidget slug={tool.slug}/></section><aside className="kt-side"><h2>Before you start</h2><p>Inputs and calculations are handled within the tool in your browser. Do not enter confidential information. Ordinary website requests and privacy preferences are described in our <Link href="/privacy">privacy policy</Link>.</p><h3>Limitations</h3><p>{tool.limits}</p></aside></div><article className="kt-guide"><h2>How to use it</h2><ol>{tool.steps.map(s=><li key={s}>{s}</li>)}</ol><h2>Worked example</h2><p>{tool.example}</p>{"reference" in tool&&<p><a href={tool.reference} target="_blank" rel="noopener noreferrer">Read the technical reference ↗</a></p>}{relatedArticle&&<p><Link href={`/articles/${relatedArticle}`}>Read the related Kloptic article →</Link></p>}<p>Have a suggestion or found a problem? <Link href="/contact">Contact Kloptic.</Link></p></article><section className="kt-section"><h2>More tools</h2><div className="kt-grid">{tools.filter(t=>t.group===tool.group&&t.slug!==tool.slug).slice(0,3).map(t=><ToolCard key={t.slug} tool={t}/>)}</div></section><footer className="kt-footer"><Link href="/tools">All tools</Link><Link href="/privacy">Privacy</Link><Link href="/editorial-policy">Editorial standards</Link><Link href="/contact">Contact</Link></footer></main></div>;
}
