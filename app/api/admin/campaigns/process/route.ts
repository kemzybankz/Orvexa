import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "../../../../../lib/supabase/server";

import { processNewsletter } from "../../../../../lib/process-newsletter";
const processSchema = z.object({campaignId:z.string().uuid()});
export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // VERIFY ADMINISTRATOR

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (
      authError ||
      !user ||
      user.id !== process.env.NEXT_PUBLIC_ADMIN_UID
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 403 }
      );
    }

    // VALIDATE REQUEST

    const body = await request.json().catch(() => null);

    const parsed = processSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid campaign ID.",
        },
        { status: 400 }
      );
    }

    const campaignId = parsed.data.campaignId;

    return await processNewsletter(campaignId);
  } catch { return NextResponse.json({success:false,message:"Unable to process campaign."},{status:500}); }
}
