import { NextResponse } from "next/server";

import { createAdminClient } from "../../../../lib/supabase/admin";
import { hashToken } from "../../../../lib/newsletter";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);

    const token = body?.token;

    // VALIDATE TOKEN

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/.test(token)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid confirmation link.",
        },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    const now = new Date().toISOString();

    // CONFIRM SUBSCRIPTION

    const { data, error } = await supabase
      .from("newsletter_subscribers")
      .update({
        status: "active",
        confirmed_at: now,
        updated_at: now,
        confirmation_token_hash: null,
        confirmation_expires_at: null,
      })
      .eq("confirmation_token_hash", hashToken(token))
      .eq("status", "pending")
      .gt("confirmation_expires_at", now)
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
            "This confirmation link has expired, is invalid or has already been used.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Your subscription has been successfully confirmed.",
    });

  } catch {
    console.error("Newsletter confirmation failed.");

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to confirm your subscription. Please try again.",
      },
      { status: 500 }
    );
  }
}