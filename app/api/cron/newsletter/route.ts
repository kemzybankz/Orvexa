import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { createAdminClient } from "../../../../lib/supabase/admin";
import { processNewsletter } from "../../../../lib/process-newsletter";
import { getSiteUrl } from "../../../../lib/newsletter";
export const maxDuration = 60;
function authorised(request:Request) {
 const secret=process.env.NEWSLETTER_CRON_SECRET;
 if(!secret || secret.length<32) return false;
 const a=Buffer.from(request.headers.get("authorization")||""), b=Buffer.from(`Bearer ${secret}`);
 return a.length===b.length && timingSafeEqual(a,b);
}
export async function POST(request:Request) {
 if(!authorised(request)) return NextResponse.json({success:false},{status:403});
 if(process.env.NEWSLETTER_AUTOMATION_ENABLED!=="true") return NextResponse.json({success:true,mode:"disabled"});
 try {
  const db=createAdminClient();
  if(process.env.NEWSLETTER_WEEKLY_DRAFT_ENABLED==="true") {
   const local=new Date(Date.now()+3600000);
   if(local.getUTCDay()===0 && local.getUTCHours()>=9) {
    const url=getSiteUrl();
    if(!url.startsWith("https://")) throw Error("Invalid site URL");
    const {error}=await db.rpc("orvexa_create_weekly_digest",{p_site_url:url});
    if(error) throw Error("Digest generation failed");
   }
  }
  if(process.env.NEWSLETTER_SENDING_ENABLED!=="true") return NextResponse.json({success:true,mode:"sending-disabled"});
  const {data,error}=await db.from("newsletter_campaigns").select("id").eq("auto_delivery",true).in("status",["queued","sending"]).lte("delivery_not_before",new Date().toISOString()).order("delivery_not_before",{ascending:true}).limit(1);
  if(error) throw Error("Campaign lookup failed");
  if(!data?.length) return NextResponse.json({success:true,mode:"idle"});
  // Avoid automatically continuing an interrupted or ambiguous delivery.
  const id=data[0].id;
  const {count,error:check}=await db.from("newsletter_deliveries").select("id",{count:"exact",head:true}).eq("campaign_id",id).in("status",["sending","failed"]);
  if(check) throw Error("Delivery check failed");
  if(count) {await db.from("newsletter_campaigns").update({auto_delivery:false}).eq("id",id);return NextResponse.json({success:true,mode:"paused-for-review"});}
  return await processNewsletter(id,true);
 }catch{console.error("Newsletter automation stopped.");return NextResponse.json({success:false,message:"Review automation logs."},{status:500});}
}
