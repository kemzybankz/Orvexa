import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "../../../../../lib/supabase/server";

const queueSchema = z.object({
  campaignId: z.string().uuid(),
  scheduledAt: z.string().datetime({offset:true}).optional(),
});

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

    const parsed = queueSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid campaign ID.",
        },
        { status: 400 }
      );
    }

    if (parsed.data.scheduledAt && Date.parse(parsed.data.scheduledAt) <= Date.now()+60000) {
      return NextResponse.json({success:false,message:"Choose a publication time at least two minutes ahead."},{status:400});
    }
    // QUEUE CAMPAIGN USING DATABASE FUNCTION

    const { data, error } = await supabase.rpc(
      "orvexa_queue_scheduled_campaign",
      {
        p_campaign_id: parsed.data.campaignId,
        p_due_at: parsed.data.scheduledAt ?? null,
      }
    );

    if (error) {
      const allowedMessages = [
        "Campaign not found",
        "Campaign is no longer a draft",
        "Campaign content is incomplete",
        "No confirmed subscribers available",
        "Newsletter functionality is disabled",
      ];

      const message = allowedMessages.includes(
        error.message
      )
        ? error.message
        : "Unable to queue campaign.";

      console.error(
        "Campaign queue failed:",
        error.code
      );

      return NextResponse.json(
        {
          success: false,
          message,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Campaign successfully queued.",
      campaign: data,
    });

  } catch {
    console.error("Campaign queue request failed.");

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to prepare campaign. Please try again.",
      },
      { status: 500 }
    );
  }
}