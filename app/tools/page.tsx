import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "../../components/public/SiteHeader";
import { ToolCard } from "../../components/tools/ToolCards";
import { tools } from "../../lib/tool-catalog";
import { getPublicSettings } from "../../lib/public-settings";
import { absoluteUrl, getRobots } from "../../lib/seo";
export const metadata: Metadata = { title:"Free online tools for privacy, tech and business | Kloptic", description:"Ten useful browser-based tools for digital privacy, file integrity, data usage, study planning and small business calculations.", alternates:{canonical:absoluteUrl("/tools")}, robots:getRobots() };
export default async function ToolsPage() {
 const settings=await getPublicSettings();
 return <div className="kloptic-public kt-page"><SiteHeader settings={settings}/><main className="kt-wrap"><nav className="kt-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span>Tools</span></nav><header className="kt-hero"><h1>Free tools for everyday problems.</h1><p>Useful, browser-based utilities with practical instructions and clear limitations. No account needed.</p></header>{Array.from(new Set(tools.map(t=>t.group))).map(group=><section className="kt-section" key={group}><h2>{group}</h2><div className="kt-grid">{tools.filter(t=>t.group===group).map(tool=><ToolCard key={tool.slug} tool={tool}/>)}</div></section>)}<footer className="kt-footer"><Link href="/about">About Kloptic</Link><Link href="/editorial-policy">Editorial standards</Link><Link href="/privacy">Privacy</Link><Link href="/contact">Report a problem</Link></footer></main></div>;
}
