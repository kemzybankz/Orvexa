import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "../../../../../lib/supabase/server";
import { createAdminClient } from "../../../../../lib/supabase/admin";
export async function POST(request: Request) {
  const db=await createClient(); const {data:{user},error}=await db.auth.getUser();
  if(error || !user || user.id!==process.env.NEXT_PUBLIC_ADMIN_UID) return NextResponse.json({success:false},{status:403});
  const body=z.object({campaignId:z.string().uuid()}).safeParse(await request.json().catch(()=>null));
  if(!body.success) return NextResponse.json({success:false},{status:400});
  const {error:failure}=await createAdminClient().from("newsletter_campaigns").update({auto_delivery:false}).eq("id",body.data.campaignId);
  return NextResponse.json({success:!failure},{status:failure?500:200});
}
