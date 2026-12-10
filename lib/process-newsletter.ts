import { NextResponse } from "next/server";

import "server-only";

import { createAdminClient } from "./supabase/admin";

import {
  getEmailClient,
  getNewsletterSender,
  getSiteUrl,
} from "./newsletter";

import { getSiteSettings } from "./settings";

import { generateUnsubscribeToken } from "./unsubscribe-token";

import { createDeliveryEmail } from "./campaign-delivery-email";

function wait(ms: number) {
  return new Promise((resolve) =>
    setTimeout(resolve, ms)
  );
}

export async function processNewsletter(campaignId: string, automatic = false) {
  try {
    // CHECK SENDING CONFIGURATION

    if (
      process.env.NEWSLETTER_SENDING_ENABLED !== "true"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Campaign delivery is currently disabled.",
        },
        { status: 403 }
      );
    }

    const sender = getNewsletterSender();

    const siteUrl = getSiteUrl();

    // PREVENT PRODUCTION SENDING WITH TEST DOMAIN

    if (
      sender.toLowerCase().includes("@resend.dev") ||
      !siteUrl.startsWith("https://")
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Configure a verified sending domain and public website URL first.",
        },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    const settings = await getSiteSettings(admin);

    if (!settings.newsletter_enabled) {
      return NextResponse.json(
        {
          success: false,
          message: "Newsletter functionality is disabled.",
        },
        { status: 403 }
      );
    }

    // RETRIEVE CAMPAIGN

    const {
      data: campaign,
      error: campaignError,
    } = await admin
      .from("newsletter_campaigns")
      .select("*")
      .eq("id", campaignId)
      .maybeSingle();

    if (campaignError || !campaign) {
      return NextResponse.json(
        {
          success: false,
          message: "Campaign not found.",
        },
        { status: 404 }
      );
    }

    if (automatic && !campaign.auto_delivery) return NextResponse.json({success:true,mode:"paused"});
    if (!automatic && campaign.auto_delivery) return NextResponse.json({success:false,message:"Pause automatic delivery before manual processing."},{status:409});
    if (campaign.delivery_not_before && Date.parse(campaign.delivery_not_before) > Date.now()) {
      return NextResponse.json({success:false,message:"Campaign is not due yet."},{status:409});
    }
    if (
      !["queued", "sending"].includes(
        campaign.status
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This campaign is not available for processing.",
        },
        { status: 409 }
      );
    }

    // VALIDATE SIGNING CONFIGURATION BEFORE CLAIMING

    generateUnsubscribeToken(
      "00000000-0000-0000-0000-000000000000"
    );

    const resend = getEmailClient();

    const batchSize = Math.max(
      1,
      Math.min(
        5,
        Number.parseInt(
          process.env.NEWSLETTER_BATCH_SIZE || "5",
          10
        ) || 5
      )
    );

    const { error: startError } = await admin
      .from("newsletter_campaigns")
      .update({
        status: "sending",
        updated_at: new Date().toISOString(),
      })
      .eq("id", campaignId)
      .in("status", ["queued", "sending"]);

    if (startError) {
      throw new Error("Unable to start campaign.");
    }

    let processed = 0;

    // PROCESS INDIVIDUAL DELIVERIES

    for (let i = 0; i < batchSize; i++) {

      const { data: allowed, error: rateError } =
        await admin.rpc(
          "reserve_newsletter_send_slot"
        );

      if (rateError) {
        throw new Error(
          "Unable to verify sending rate limit."
        );
      }

      if (!allowed) {
        break;
      }
      const {
        data: claimedRows,
        error: claimError,
      } = await admin.rpc(
        "claim_newsletter_delivery",
        {
          p_campaign_id: campaignId,
        }
      );

      if (claimError) {
        throw new Error("Unable to claim delivery.");
      }

      const delivery = claimedRows?.[0];

      if (!delivery) break;
      // A cancellation/disable must not initiate further deliveries.
      if (automatic) {
        const {data: current,error: checkError} = await admin.from("newsletter_campaigns").select("auto_delivery").eq("id",campaignId).single();
        if (checkError || !current?.auto_delivery) {
          await admin.from("newsletter_deliveries").update({status:"failed",error_message:"Automation paused after claim; review before retrying.",updated_at:new Date().toISOString()}).eq("id",delivery.id).eq("status","sending");
          break;
        }
      }

      const updateDelivery = async (
        values: Record<string, unknown>
      ) => {
        const { error } = await admin
          .from("newsletter_deliveries")
          .update({
            ...values,
            updated_at: new Date().toISOString(),
          })
          .eq("id", delivery.id)
          .eq("status", "sending");

        if (error) {
          throw new Error(
            "Unable to record delivery status."
          );
        }
      };

      // RECHECK SUBSCRIPTION STATUS

      const {
        data: subscriber,
        error: subscriberError,
      } = await admin
        .from("newsletter_subscribers")
        .select("id, email, status, confirmed_at, suppressed_at")
        .eq("id", delivery.subscriber_id)
        .maybeSingle();

      if (subscriberError) {
        throw new Error(
          "Unable to verify subscriber."
        );
      }

      if (
        !subscriber ||
        subscriber.status !== "active" ||
        !subscriber.confirmed_at ||
        subscriber.suppressed_at ||
        subscriber.email !== delivery.email
      ) {
        await updateDelivery({
          status: "skipped",
          error_message:
            "Subscriber is no longer eligible.",
        });

        processed++;
        continue;
      }

      // GENERATE PERSONALISED UNSUBSCRIBE LINK

      const token = generateUnsubscribeToken(
        subscriber.id
      );

      const unsubscribeUrl =
        `${siteUrl}/newsletter/unsubscribe?token=` +
        encodeURIComponent(token);

      const html = createDeliveryEmail({
        subject: campaign.subject,
        previewText: campaign.preview_text || "",
        content: campaign.content,
        siteName: settings.site_name || "Kloptic",
        siteUrl,
        unsubscribeUrl,
      });

      // SUBMIT EMAIL TO RESEND

      const { data, error } =
        await resend.emails.send(
          {
            from: sender,

            to: subscriber.email,

            subject: campaign.subject,

            
            headers: {
              "List-Unsubscribe":
                `<${siteUrl}/api/newsletter/one-click?token=${encodeURIComponent(token)}>`,

              "List-Unsubscribe-Post":
                "List-Unsubscribe=One-Click",
            },

            html,
          },
          {
            idempotencyKey:
              `orvexa-campaign/${delivery.id}`,
          }
        );

      if (error || !data) {
        // Never continue unattended after provider rejection or ambiguity.
        const { error: pauseError } = await admin.from("newsletter_campaigns")
          .update({auto_delivery:false}).eq("id",campaignId);
        if (pauseError) throw new Error("Unable to pause automatic delivery.");
        // REQUIRE REVIEW BEFORE ANY RETRY

        await updateDelivery({
          status: "failed",
          error_message:
            error?.name || "Unknown provider error",
        });

        processed++;

        // STOP BATCH AFTER PROVIDER ERROR

        break;
      }

      // RECORD PROVIDER ACCEPTANCE

      await updateDelivery({
        status: "sent",
        provider_email_id: data.id,
        sent_at: new Date().toISOString(),
        error_message: null,
      });

      processed++;

      // SMALL DELAY BETWEEN EMAIL SUBMISSIONS

      await wait(1000);
    }

    const { data: summary, error: summaryError } =
      await admin.rpc("sync_newsletter_campaign", {
        p_campaign_id: campaignId,
      });

    if (summaryError) {
      throw new Error("Unable to synchronise campaign statistics.");
    }

    return NextResponse.json({
      summary,
      success: true,
      message: "Delivery batch processed.",
      processed,
      campaignId,
    });

  } catch {
    if (automatic) {
      try { await createAdminClient().from("newsletter_campaigns").update({auto_delivery:false}).eq("id",campaignId); } catch { /* Review interrupted jobs manually. */ }
    }
    console.error(
      "Newsletter delivery processing failed."
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Delivery processing stopped. Review campaign records before retrying.",
      },
      { status: 500 }
    );
  }
}


