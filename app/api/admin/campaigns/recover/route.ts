import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "../../../../../lib/supabase/server";
import { createAdminClient } from "../../../../../lib/supabase/admin";

const recoverySchema = z.object({
  campaignId: z.string().uuid(),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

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

    const body = await request.json().catch(() => null);

    const parsed = recoverySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid campaign ID.",
        },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    const { data, error } = await admin.rpc(
      "recover_newsletter_deliveries",
      {
        p_campaign_id: parsed.data.campaignId,
      }
    );

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json({
      success: true,
      recovered: data || 0,
      message:
        `${data || 0} interrupted deliveries marked for review.`,
    });

  } catch {
    console.error("Delivery recovery failed.");

    return NextResponse.json(
      {
        success: false,
        message: "Unable to recover deliveries.",
      },
      { status: 500 }
    );
  }
}