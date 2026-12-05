import { NextResponse } from "next/server";

import { createAdminClient } from "../../../../lib/supabase/admin";

import { verifyUnsubscribeToken } from "../../../../lib/unsubscribe-token";

export async function POST(request: Request) {
  try {
    const url = new URL(request.url);

    const token = url.searchParams.get("token") || "";

    if (token.length > 150) {
      return NextResponse.json(
        { message: "Invalid token." },
        { status: 400 }
      );
    }

    const subscriberId =
      verifyUnsubscribeToken(token);

    if (!subscriberId) {
      return NextResponse.json(
        { message: "Invalid token." },
        { status: 400 }
      );
    }

    const form = await request.formData();

    if (
      form.get("List-Unsubscribe") !== "One-Click"
    ) {
      return NextResponse.json(
        { message: "Invalid request." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    const now = new Date().toISOString();

    const { error } = await admin
      .from("newsletter_subscribers")
      .update({
        status: "unsubscribed",
        unsubscribed_at: now,
        updated_at: now,
        confirmation_token_hash: null,
        confirmation_expires_at: null,
      })
      .eq("id", subscriberId)
      .in("status", ["active", "pending"]);

    if (error) {
      throw new Error(error.message);
    }

    return new Response(null, {
      status: 200,

      headers: {
        "Cache-Control": "no-store",
      },
    });

  } catch {
    return NextResponse.json(
      { message: "Unable to unsubscribe." },
      { status: 500 }
    );
  }
}