"use client";
import { useState, type ReactNode } from "react";
import type { ToolSlug } from "../../lib/tool-catalog";
import { valid, dataGB, classification, reorderPoint, invoice, studyPlan } from "../../lib/tool-math";

function Field({ label, value, set, max, step=1 }: { label: string; value: string; set: (v:string)=>void; max?:number; step?:number }) {
  return <label className="kt-field"><span>{label}</span><input type="number" min="0" max={max} step={step} value={value} onChange={e=>set(e.target.value)} /></label>;
}
function Result({ label, children }: {label:string;children:ReactNode}) {
  return <div className="kt-result"><small>{label}</small><strong>{children}</strong></div>;
}
const fmt=(n:number)=>new Intl.NumberFormat("en",{maximumFractionDigits:2}).format(n);
function Numbers({fields,initial,render,validate}: {fields:string[];initial:number[];render:(n:number[])=>ReactNode;validate?:(n:number[])=>boolean}) {
  const [values,setValues]=useState(initial.map(String));
  const nums=values.map(Number);
  const ok=values.every(v=>v.trim()!=="")&&valid(nums)&&nums.every(n=>n<=1e9)&&(!validate||validate(nums));
  return <><div className="kt-fields">{fields.map((label,i)=><Field key={label} label={label} value={values[i]} set={v=>setValues(old=>old.map((x,j)=>j===i?v:x))} step={0.01}/>)}</div>
  <div aria-live="polite" className="kt-results">{ok?render(nums):<p role="status">Enter valid non-negative values within the stated limits.</p>}</div><button className="kt-secondary" type="button" onClick={()=>setValues(initial.map(String))}>Reset example</button></>;
}
function Privacy() {
  const [result,setResult] = useState<[string,string][]>([]);
  function run(){ setResult([["Browser user agent",navigator.userAgent],["Preferred language",navigator.language||"Not available"],["Time zone",Intl.DateTimeFormat().resolvedOptions().timeZone||"Not available"],["Viewport",`${innerWidth} × ${innerHeight} CSS pixels`],["Screen size",`${screen.width} × ${screen.height} CSS pixels`],["Cookie preference",navigator.cookieEnabled?"Browser reports enabled":"Browser reports disabled"]]); }
  return <><button className="kt-primary" onClick={run}>Run local check</button>{result.length>0&&<dl className="kt-observations" aria-live="polite">{result.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}<p className="kt-note">No IP lookup, location request, fingerprint identifier, or transmission of results.</p></>;
}
function Password() {
  const [value,setValue]=useState("");const [show,setShow]=useState(false);
  const flags = [value.length<15&&"Short example — try a longer one.",/(.)\1{2,}/i.test(value)&&"Repeated characters detected.",/password|qwerty|12345|abcdef|letmein/i.test(value)&&"Common word or sequence detected.",/^(\d+|[a-z]+)$/i.test(value)&&"One character class only; predictability matters more than a checklist."].filter(Boolean);
  return <><p className="kt-note">Use a fictional password only. This tool is not a breach check.</p><label className="kt-field"><span>Sample password</span><input type={show?"text":"password"} value={value} maxLength={200} autoComplete="off" spellCheck={false} onChange={e=>setValue(e.target.value)}/></label><div className="kt-actions"><button className="kt-secondary" onClick={()=>setShow(!show)}>{show?"Hide":"Show"} sample</button><button className="kt-secondary" onClick={()=>{setValue("");setShow(false)}}>Clear</button></div>{value&&<div aria-live="polite"><Result label="Characters">{value.length}</Result><ul className="kt-list">{flags.length?flags.map(f=><li key={String(f)}>{f}</li>):<li>No listed pattern detected. This does not establish that the password is strong or unique.</li>}</ul></div>}</>;
}
function saveBlob(blob:Blob,name:string){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}
function Photo(){
  const [file,setFile]=useState<File|null>(null);const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);const [output,setOutput]=useState<Blob|null>(null);
  async function process(){if(!file)return;setBusy(true);setOutput(null);setMessage("");let url="";
    try {if(!/^(image\/jpeg|image\/png)$/.test(file.type)||file.size>15*1024*1024)throw Error("Select a JPEG or PNG under 15 MB.");
      url=URL.createObjectURL(file);const image=new Image();image.src=url;await image.decode();
      if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>16_000_000)throw Error("Image exceeds 16 megapixels.");
      const canvas=document.createElement("canvas");canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const ctx=canvas.getContext("2d");if(!ctx)throw Error("Canvas unavailable.");ctx.drawImage(image,0,0);
      const blob=await new Promise<Blob|null>(r=>canvas.toBlob(r,"image/png"));if(!blob)throw Error("Export failed.");setOutput(blob);setMessage(`Created ${canvas.width} × ${canvas.height} PNG (${fmt(blob.size/1024)} KiB). Inspect the copy before sharing.`);
    } catch(e){setMessage(e instanceof Error?e.message:"Unable to decode this file.");} finally{if(url)URL.revokeObjectURL(url);setBusy(false);}
  }
  return <><label className="kt-field"><span>JPEG or PNG (max 15 MB)</span><input type="file" accept="image/jpeg,image/png" disabled={busy} onChange={e=>{setFile(e.target.files?.[0]||null);setOutput(null);setMessage("");}}/></label><div className="kt-actions"><button className="kt-primary" disabled={!file||busy} onClick={process}>{busy?"Creating copy…":"Create fresh PNG"}</button>{output&&<button className="kt-secondary" onClick={()=>saveBlob(output,"kloptic-clean-copy.png")}>Download PNG</button>}</div><p role="status">{message}</p><p className="kt-note">The original remains unchanged. Verify the new file locally; visible identifying content remains.</p></>;
}
function Hash(){
  const [file,setFile]=useState<File|null>(null);const [ref,setRef]=useState("");const [digest,setDigest]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);
  async function run(){if(!file)return;setBusy(true);setError("");setDigest("");try{if(file.size>50*1024*1024)throw Error("Select a file under 50 MB.");if(!crypto.subtle)throw Error("Web Crypto requires HTTPS or localhost.");const hash=await crypto.subtle.digest("SHA-256",await file.arrayBuffer());setDigest(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join(""));}catch(e){setError(e instanceof Error?e.message:"Hash calculation failed.");}finally{setBusy(false);}}
  const normal=ref.trim().toLowerCase();
  return <><label className="kt-field"><span>File (max 50 MB)</span><input type="file" disabled={busy} onChange={e=>{setFile(e.target.files?.[0]||null);setDigest("");setError("");}}/></label><label className="kt-field"><span>Trusted SHA-256 reference (optional)</span><input type="text" value={ref} onChange={e=>setRef(e.target.value)} maxLength={100} spellCheck={false}/></label><button className="kt-primary" disabled={!file||busy} onClick={run}>{busy?"Calculating…":"Calculate SHA-256"}</button><div aria-live="polite">{error&&<p>{error}</p>}{digest&&<><code className="kt-digest">{digest}</code>{normal&&<p>{!/^[0-9a-f]{64}$/.test(normal)?"Reference must be exactly 64 hexadecimal characters.":normal===digest?"Reference matches.":"Reference does not match."}</p>}</>}</div></>;
}
function JSONTool(){
  const [input,setInput]=useState('{"name":"Ayo","active":true}');const [out,setOut]=useState("");const [status,setStatus]=useState("");
  function format(){try{if(input.length>100000)throw Error("Use a sample below 100,000 characters.");setOut(JSON.stringify(JSON.parse(input),null,2));setStatus("Valid JSON syntax.");}catch(e){setOut("");setStatus(e instanceof Error?e.message:"Invalid JSON.");}}
  return <><label className="kt-field"><span>Sample JSON — remove secrets first</span><textarea rows={7} value={input} onChange={e=>{setInput(e.target.value);setOut("");setStatus("");}} maxLength={100000} spellCheck={false}/></label><div className="kt-actions"><button className="kt-primary" onClick={format}>Validate &amp; format</button><button className="kt-secondary" onClick={()=>{setInput("");setStatus("");setOut("");}}>Clear</button></div><p role="status">{status}</p>{out&&<label className="kt-field"><span>Formatted result</span><textarea rows={7} value={out} readOnly spellCheck={false}/></label>}</>;
}
export default function ToolWidget({slug}:{slug:ToolSlug}){
  switch(slug){
    case "browser-privacy-checker":return <Privacy/>;
    case "password-checker":return <Password/>;
    case "photo-metadata-remover":return <Photo/>;
    case "file-hash-checker":return <Hash/>;
    case "json-validator":return <JSONTool/>;
    case "mobile-data-calculator":return <Numbers fields={["Activity A: minutes per day","Activity A: MB per hour","Activity B: minutes per day","Activity B: MB per hour","Days in period"]} initial={[60,500,60,100,30]} validate={n=>n[0]+n[2]<=1440&&n[4]>0&&n[4]<=366} render={n=><><Result label="Estimated data">{fmt(dataGB([n[0],n[2]],[n[1],n[3]],n[4]))} GB</Result><Result label="Daily estimate">{fmt(dataGB([n[0],n[2]],[n[1],n[3]],1)*1000)} MB</Result></>}/>;
    case "classification-metrics":return <Numbers fields={["True positives","False positives","False negatives","True negatives"]} initial={[80,20,40,860]} validate={n=>n.every(Number.isInteger)} render={n=>Object.entries(classification(n[0],n[1],n[2],n[3])).map(([k,v])=><Result key={k} label={k}>{v===null?"Not defined":fmt(v*100)+"%"}</Result>)}/>;
    case "inventory-reorder-calculator":return <Numbers fields={["Average units sold per day","Lead time (days)","Safety stock (units)","Inventory position (units)"]} initial={[8,5,12,45]} render={n=><><Result label="Estimated reorder point">{fmt(reorderPoint(n[0],n[1],n[2]))} units</Result><Result label="Inventory comparison">{n[3]<=reorderPoint(n[0],n[1],n[2])?"At or below point":"Above point"}</Result></>}/>;
    case "invoice-estimator":return <Numbers fields={["Quantity","Unit price (₦)","Discount (%)","Optional charge (%)"]} initial={[3,2000,10,5]} validate={n=>n[2]<=100&&n[3]<=100&&n[0]*n[1]<=1e10} render={n=>Object.entries(invoice(n[0],n[1],n[2],n[3])).map(([k,v])=><Result key={k} label={k}>₦{fmt(v)}</Result>)}/>;
    case "study-session-planner":return <Numbers fields={["Available minutes","Focus minutes per session","Break minutes between sessions"]} initial={[125,25,5]} validate={n=>n.every(Number.isInteger)&&n[0]<=1440&&n[1]>0&&n[1]<=1440&&n[2]<=1440} render={n=>{const p=studyPlan(n[0],n[1],n[2]);return <><Result label="Full sessions">{p.count}</Result><Result label="Focus minutes">{p.focusMinutes}</Result><Result label="Break minutes">{p.breaks}</Result><Result label="Unallocated minutes">{p.remaining}</Result></>}}/>;
  }
}
