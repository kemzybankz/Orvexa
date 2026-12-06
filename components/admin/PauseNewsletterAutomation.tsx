"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
export default function PauseNewsletterAutomation({campaignId}:{campaignId:string}) {
 const router=useRouter(); const [busy,setBusy]=useState(false); const [message,setMessage]=useState("");
 async function pause(){setBusy(true);try{const r=await fetch("/api/admin/campaigns/pause",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({campaignId})});if(!r.ok)throw Error();setMessage("Automatic delivery paused. An in-flight email may still finish.");router.refresh();}catch{setMessage("Unable to pause. Try again.");}finally{setBusy(false);}}
 return <div><button type="button" disabled={busy} onClick={pause} className="border border-amber-500/40 rounded-lg px-4 py-3 text-amber-300 text-sm">{busy?"Pausing…":"Pause automatic delivery"}</button><p role="status" className="text-xs text-slate-400 mt-2">{message}</p></div>;
}
