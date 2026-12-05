import { NextResponse } from "next/server";
import { Webhook } from "svix";
import { z } from "zod";

import { createAdminClient } from "../../../../lib/supabase/admin";

const eventSchema = z.object({
  type: z.string(),

  data: z.object({
    email_id: z.string().min(1),
  }),
});

export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;

  if (!secret) {
    return NextResponse.json(
      { message: "Webhook not configured." },
      { status: 503 }
    );
  }

  const payload = await request.text();

  let verifiedEvent: unknown;

  // VERIFY WEBHOOK SIGNATURE

  try {
    const webhook = new Webhook(secret);

    verifiedEvent = webhook.verify(payload, {
      "svix-id": request.headers.get("svix-id") || "",

      "svix-timestamp":
        request.headers.get("svix-timestamp") || "",

      "svix-signature":
        request.headers.get("svix-signature") || "",
    });

  } catch {
    return NextResponse.json(
      { message: "Invalid webhook signature." },
      { status: 400 }
    );
  }

  const parsed = eventSchema.safeParse(verifiedEvent);

  if (!parsed.success) {
    return NextResponse.json(
      { message: "Invalid event." },
      { status: 400 }
    );
  }

  const supportedEvents = [
    "email.delivered",
    "email.bounced",
    "email.complained",
    "email.suppressed",
    "email.failed",
  ];

  if (!supportedEvents.includes(parsed.data.type)) {
    return NextResponse.json({
      success: true,
      ignored: true,
    });
  }

  try {
    const admin = createAdminClient();

    const emailId = parsed.data.data.email_id;

    const { data, error } = await admin.rpc(
      "handle_newsletter_webhook",
      {
        p_event_id: request.headers.get("svix-id"),

        p_event_type: parsed.data.type,

        p_provider_email_id: emailId,
      }
    );

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      // Provider event may arrive before the
      // delivery ID is recorded in Supabase.

      return NextResponse.json(
        { message: "Matching delivery unavailable." },
        { status: 503 }
      );
    }

    const { data: delivery, error: lookupError } =
      await admin
        .from("newsletter_deliveries")
        .select("campaign_id")
        .eq("provider_email_id", emailId)
        .maybeSingle();

    if (lookupError) {
      throw new Error(lookupError.message);
    }

    if (delivery) {
      const { error: syncError } = await admin.rpc(
        "sync_newsletter_campaign",
        {
          p_campaign_id: delivery.campaign_id,
        }
      );

      if (syncError) {
        throw new Error(syncError.message);
      }
    }

    return NextResponse.json({
      success: true,
    });

  } catch {
    console.error("Newsletter webhook processing failed.");

    return NextResponse.json(
      { message: "Webhook processing failed." },
      { status: 500 }
    );
  }
}