import { NextResponse } from "next/server";
import { z } from "zod";

import { createClient } from "../../../../../lib/supabase/server";

import {
  getEmailClient,
  getNewsletterSender,
} from "../../../../../lib/newsletter";

import { getSiteSettings } from "../../../../../lib/settings";

import { createCampaignEmail } from "../../../../../lib/campaign-email";

const testEmailSchema = z.object({
  subject: z.string().trim().min(1).max(150),

  previewText: z.string().max(200),

  content: z.string().trim().min(1).max(200000),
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
          message: "Unauthorized.",
        },
        { status: 403 }
      );
    }

    // VALIDATE REQUEST

    const body = await request.json().catch(() => null);

    const parsed = testEmailSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please provide a valid email subject and newsletter content.",
        },
        { status: 400 }
      );
    }

    // CONFIGURED TEST RECIPIENT

    const recipient =
      process.env.NEWSLETTER_TEST_EMAIL?.trim();

    if (
      !recipient ||
      !z.string().email().safeParse(recipient).success
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Test email address is not configured correctly.",
        },
        { status: 500 }
      );
    }

    const settings = await getSiteSettings(supabase);

    const siteName = settings.site_name || "Kloptic";

    const { subject, previewText, content } = parsed.data;

    const html = createCampaignEmail({
      subject,
      previewText,
      content,
      siteName,
    });

    // SEND TEST EMAIL

    const resend = getEmailClient();

    const { data, error } = await resend.emails.send({
      from: getNewsletterSender(),

      to: recipient,

      subject: `[TEST] ${subject}`,

      html,
    });

    if (error || !data) {
      console.error(
        "Test email failed:",
        error?.name || "Unknown delivery error"
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to send test email. Check your Resend configuration.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,

      message: "Test email submitted successfully.",

      email: recipient,
    });

  } catch {
    console.error("Campaign test email failed.");

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to send the test email. Please try again.",
      },
      { status: 500 }
    );
  }
}