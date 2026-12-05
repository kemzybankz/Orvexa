import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "../../../../../lib/supabase/server";

const deleteSchema = z.object({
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
    const parsed = deleteSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid campaign ID.",
        },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("newsletter_campaigns")
      .delete()
      .eq("id", parsed.data.campaignId)
      .eq("status", "draft")
      .select("id")
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Campaign not found or no longer a draft.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Campaign draft deleted successfully.",
    });
  } catch {
    console.error("Campaign deletion failed.");

    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete campaign.",
      },
      { status: 500 }
    );
  }
}