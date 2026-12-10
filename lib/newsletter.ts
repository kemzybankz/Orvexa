import "server-only";

import { randomBytes, createHash } from "node:crypto";
import { Resend } from "resend";
import { z } from "zod";

// EMAIL VALIDATION

export const subscriberSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .email("Please enter a valid email address."),
});

// GENERATE SECURE TOKEN

export function generateToken() {
  return randomBytes(32).toString("hex");
}

// HASH TOKEN

export function hashToken(token: string) {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}

// CONFIRMATION EXPIRY

export function getConfirmationExpiry() {
  return new Date(
    Date.now() + 24 * 60 * 60 * 1000
  ).toISOString();
}

// WEBSITE URL

export function getSiteUrl() {
  const siteUrl =
    process.env.SITE_URL ||
    "http://localhost:3000";

  return siteUrl.replace(/\/+$/, "");
}

// RESEND EMAIL CLIENT

export function getEmailClient() {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error(
      "Email service is not configured."
    );
  }

  return new Resend(apiKey);
}

// NEWSLETTER SENDER

export function getNewsletterSender() {
  return (
    process.env.NEWSLETTER_FROM ||
    "Kloptic <onboarding@resend.dev>"
  );
}