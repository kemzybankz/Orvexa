import { NextResponse } from "next/server";

import { createAdminClient } from "../../../../lib/supabase/admin";

import { hashToken } from "../../../../lib/newsletter";

import {
  verifyUnsubscribeToken,
  isUnsubscribeTokenFormat,
} from "../../../../lib/unsubscribe-token";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);

    const token = body?.token;

    // VALIDATE TOKEN FORMAT

    if (
      typeof token !== "string" ||
      !isUnsubscribeTokenFormat(token)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid unsubscribe link.",
        },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    let subscriberId: string | null = null;

    // SUPPORT NEW SIGNED TOKENS

    if (token.startsWith("v1.")) {
      subscriberId =
        verifyUnsubscribeToken(token);

      if (!subscriberId) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid unsubscribe link.",
          },
          { status: 400 }
        );
      }
    }

    // SUPPORT EXISTING CONFIRMATION EMAIL LINKS

    let lookup = supabase
      .from("newsletter_subscribers")
      .select("id, status");

    if (subscriberId) {
      lookup = lookup.eq("id", subscriberId);
    } else {
      lookup = lookup.eq(
        "unsubscribe_token_hash",
        hashToken(token)
      );
    }

    const {
      data: subscriber,
      error: lookupError,
    } = await lookup.maybeSingle();

    if (lookupError) {
      throw new Error(lookupError.message);
    }

    if (!subscriber) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This unsubscribe link is no longer valid.",
        },
        { status: 400 }
      );
    }

    // ALREADY UNSUBSCRIBED

    if (subscriber.status === "unsubscribed") {
      return NextResponse.json({
        success: true,
        message: "You are already unsubscribed.",
      });
    }

    const now = new Date().toISOString();

    // UPDATE SUBSCRIBER STATUS

    let update = supabase
      .from("newsletter_subscribers")
      .update({
        status: "unsubscribed",
        unsubscribed_at: now,
        updated_at: now,
        confirmation_token_hash: null,
        confirmation_expires_at: null,
      })
      .eq("id", subscriber.id)
      .in("status", ["active", "pending"]);

    if (!subscriberId) {
      update = update.eq(
        "unsubscribe_token_hash",
        hashToken(token)
      );
    }

    const { data, error } = await update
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
            "Subscription status changed. Please try again.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "You have successfully unsubscribed from our newsletter.",
    });

  } catch {
    console.error("Newsletter unsubscribe failed.");

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to unsubscribe. Please try again later.",
      },
      { status: 500 }
    );
  }
}