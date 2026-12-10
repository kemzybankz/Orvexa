import { NextResponse } from "next/server";

import { createAdminClient } from "../../../../lib/supabase/admin";
import { getSiteSettings } from "../../../../lib/settings";

import {
  subscriberSchema,
  generateToken,
  hashToken,
  getConfirmationExpiry,
  getSiteUrl,
  getEmailClient,
  getNewsletterSender,
} from "../../../../lib/newsletter";



// GENERIC SUCCESS RESPONSE

function successResponse() {
  return NextResponse.json({
    success: true,
    message:
      "If your email is eligible, you will receive a confirmation link shortly.",
  });
}

// NEWSLETTER SUBSCRIPTION API

export async function POST(request: Request) {
  try {
    // VALIDATE REQUEST BODY

    const body = await request.json().catch(() => null);

    const validation = subscriberSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    const { email } = validation.data;

    const supabase = createAdminClient();

    // CHECK NEWSLETTER SETTINGS

    const settings = await getSiteSettings(supabase);

    if (!settings.newsletter_enabled) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Newsletter subscriptions are currently unavailable.",
        },
        { status: 403 }
      );
    }

    // CHECK EXISTING SUBSCRIBER

    const {
      data: existingSubscriber,
      error: lookupError,
    } = await supabase
      .from("newsletter_subscribers")
      .select("id, status, updated_at")
      .eq("email", email)
      .maybeSingle();

    if (lookupError) {
      throw new Error(lookupError.message);
    }

    // PREVENT DUPLICATE ACTIVE SUBSCRIPTIONS

    if (existingSubscriber?.status === "active") {
      return successResponse();
    }

    // PREVENT REPEATED EMAIL REQUESTS

    if (existingSubscriber) {
      const lastUpdate = new Date(
        existingSubscriber.updated_at
      ).getTime();

      const elapsed = Date.now() - lastUpdate;

      if (elapsed < 60 * 1000) {
        return successResponse();
      }
    }

    // GENERATE SECURE TOKENS

    const confirmationToken = generateToken();

    const unsubscribeToken = generateToken();

    const now = new Date().toISOString();

    const subscriberData = {
      email,

      status: "pending",

      source: "website",

      confirmation_token_hash:
        hashToken(confirmationToken),

      confirmation_expires_at:
        getConfirmationExpiry(),

      unsubscribe_token_hash:
        hashToken(unsubscribeToken),

      subscribed_at: now,

      confirmed_at: null,

      unsubscribed_at: null,

      updated_at: now,
    };

    // UPDATE EXISTING SUBSCRIBER

    if (existingSubscriber) {
      const {
        data: updatedSubscriber,
        error: updateError,
      } = await supabase
        .from("newsletter_subscribers")
        .update(subscriberData)
        .eq("id", existingSubscriber.id)
        .eq("updated_at", existingSubscriber.updated_at)
        .neq("status", "active")
        .select("id")
        .maybeSingle();

      if (updateError) {
        throw new Error(updateError.message);
      }

      if (!updatedSubscriber) {
        return successResponse();
      }

    } else {

      // CREATE NEW SUBSCRIBER

      const { error: insertError } = await supabase
        .from("newsletter_subscribers")
        .insert(subscriberData);

      if (insertError) {
        if (insertError.code === "23505") {
          return successResponse();
        }

        throw new Error(insertError.message);
      }
    }

    // GENERATE CONFIRMATION LINK

    const confirmationUrl = new URL(
      "/newsletter/confirm",
      getSiteUrl()
    );

    confirmationUrl.searchParams.set(
      "token",
      confirmationToken
    );

    // GENERATE UNSUBSCRIBE LINK

    const unsubscribeUrl = new URL(
      "/newsletter/unsubscribe",
      getSiteUrl()
    );

    unsubscribeUrl.searchParams.set(
      "token",
      unsubscribeToken
    );

    // SEND CONFIRMATION EMAIL

    const resend = getEmailClient();

    const { error: emailError } =
      await resend.emails.send({
        from: getNewsletterSender(),

        to: email,

        subject: "Confirm your Kloptic subscription",

        text: `
Welcome to Kloptic.

Thank you for subscribing to our newsletter.

Confirm your subscription:
${confirmationUrl.toString()}

This confirmation link expires in 24 hours.

If you did not request this subscription,
you can ignore this email.

Cancel your subscription:
${unsubscribeUrl.toString()}

Kloptic - Know more. See further.
        `,

        html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport"
    content="width=device-width, initial-scale=1.0">
</head>

<body style="
  margin:0;
  padding:30px 15px;
  background:#f5f6f8;
  font-family:Arial,sans-serif;
  color:#142943;
">

  <table
    role="presentation"
    width="100%"
    cellspacing="0"
    cellpadding="0"
    style="
      max-width:600px;
      margin:auto;
      background:#ffffff;
      border:1px solid #e9ebee;
      border-radius:10px;
      overflow:hidden;
    "
  >

    <tr>
      <td style="
        background:#142943;
        padding:30px;
        text-align:center;
      ">

        <div style="
          color:#ffffff;
          font-size:32px;
          font-weight:800;
          letter-spacing:-1px;
        ">
          KLOPTIC<span style="color:#c39a61;">.</span>
        </div>

        <p style="
          color:#bac5d1;
          font-size:12px;
          margin-bottom:0;
        ">
          KNOW MORE. SEE FURTHER.
        </p>

      </td>
    </tr>

    <tr>
      <td style="padding:40px 30px;">

        <p style="
          color:#a67c43;
          font-size:11px;
          font-weight:700;
          letter-spacing:2px;
        ">
          THE KLOPTIC NEWSLETTER
        </p>

        <h1 style="
          font-family:Georgia,serif;
          font-size:32px;
          line-height:1.3;
          color:#142943;
        ">
          Welcome to a world of discovery.
        </h1>

        <p style="
          color:#64748b;
          font-size:15px;
          line-height:1.8;
        ">
          Thank you for subscribing to Kloptic.
          You're one step away from discovering
          fresh perspectives, insightful articles
          and ideas shaping our world.
        </p>

        <p style="
          color:#64748b;
          font-size:15px;
          line-height:1.8;
        ">
          Please confirm your email address
          by clicking the button below.
        </p>

        <div style="
          text-align:center;
          margin:35px 0;
        ">

          <a
            href="${confirmationUrl.toString()}"
            style="
              display:inline-block;
              background:#142943;
              color:#ffffff;
              padding:17px 28px;
              text-decoration:none;
              font-size:14px;
              font-weight:700;
              border-radius:5px;
            "
          >
            Confirm my subscription
          </a>

        </div>

        <div style="
          background:#f7f8fa;
          border-left:3px solid #c39a61;
          padding:18px;
          color:#64748b;
          font-size:12px;
          line-height:1.8;
        ">
          This confirmation link expires
          in 24 hours.
        </div>

        <p style="
          color:#94a3b8;
          font-size:12px;
          line-height:1.8;
          margin-top:25px;
        ">
          If you did not request this subscription,
          simply ignore this email.
        </p>

      </td>
    </tr>

    <tr>
      <td style="
        background:#142943;
        padding:25px;
        text-align:center;
      ">

        <p style="
          color:#ffffff;
          font-size:14px;
        ">
          Stay curious. Stay informed.
        </p>

        <p style="
          color:#bac5d1;
          font-size:11px;
          line-height:1.8;
        ">
          © ${new Date().getFullYear()} KLOPTIC.
          All rights reserved.
        </p>

        <a
          href="${unsubscribeUrl.toString()}"
          style="
            color:#d5ad65;
            font-size:11px;
            text-decoration:underline;
          "
        >
          Cancel subscription
        </a>

      </td>
    </tr>

  </table>

</body>
</html>
        `,
      });

    if (emailError) {
      console.error(
        "Newsletter email delivery failed:",
        emailError.name
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to send confirmation email. Please try again in a minute.",
        },
        { status: 503 }
      );
    }

    return successResponse();

  }  catch (error) {
    console.error("NEWSLETTER ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process your subscription.",
        details:
          process.env.NODE_ENV === "development" &&
          error instanceof Error
            ? error.message
            : undefined,
      },
      { status: 500 }
    );
  }
}
