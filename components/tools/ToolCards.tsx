import Link from "next/link";
import { ArrowUpRight, ShieldCheck, KeyRound, Image, Wifi, FileCheck, Braces, ChartNoAxesCombined, Package, Receipt, BookOpen } from "lucide-react";
import { tools, type Tool } from "../../lib/tool-catalog";
const icons = {shield:ShieldCheck,key:KeyRound,image:Image,wifi:Wifi,file:FileCheck,code:Braces,chart:ChartNoAxesCombined,box:Package,receipt:Receipt,book:BookOpen};
export function ToolCard({tool}:{tool:Tool}) {
 const Icon=icons[tool.icon];
 return <Link className="kt-card" href={`/tools/${tool.slug}`}><span className="kt-icon"><Icon size={23} strokeWidth={1.7}/></span><span className="kt-card-text"><strong>{tool.name}</strong><span>{tool.description}</span></span><ArrowUpRight className="kt-arrow" size={19}/></Link>;
}
export function HomeTools(){
 return <section className="kt-home kt-wrap" aria-labelledby="kt-home-heading"><div className="kt-heading"><div><h2 id="kt-home-heading">Useful tools, real solutions.</h2><p>Check your digital privacy, verify files and solve everyday problems.</p></div><Link className="kt-link" href="/tools">Explore all 10 tools →</Link></div><div className="kt-grid">{tools.slice(0,3).map(tool=><ToolCard key={tool.slug} tool={tool}/>)}</div></section>;
}
