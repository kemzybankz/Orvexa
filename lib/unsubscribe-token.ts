import "server-only";

import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getSecret() {
  const secret =
    process.env.NEWSLETTER_UNSUBSCRIBE_SECRET;

  if (!secret || !/^[a-f0-9]{64}$/i.test(secret)) {
    throw new Error(
      "Newsletter unsubscribe secret is missing or invalid."
    );
  }

  return Buffer.from(secret, "hex");
}

// GENERATE SIGNATURE

function createSignature(subscriberId: string) {
  return createHmac("sha256", getSecret())
    .update(`orvexa:unsubscribe:v1:${subscriberId}`)
    .digest("hex");
}

// GENERATE SIGNED TOKEN

export function generateUnsubscribeToken(
  subscriberId: string
) {
  if (!UUID_PATTERN.test(subscriberId)) {
    throw new Error("Invalid subscriber ID.");
  }

  const signature = createSignature(subscriberId);

  return `v1.${subscriberId}.${signature}`;
}

// VERIFY SIGNED TOKEN

export function verifyUnsubscribeToken(
  token: string
): string | null {
  const parts = token.split(".");

  if (parts.length !== 3) return null;

  const [version, subscriberId, signature] = parts;

  if (
    version !== "v1" ||
    !UUID_PATTERN.test(subscriberId) ||
    !/^[a-f0-9]{64}$/i.test(signature)
  ) {
    return null;
  }

  const expectedSignature =
    createSignature(subscriberId);

  const actualBuffer =
    Buffer.from(signature, "hex");

  const expectedBuffer =
    Buffer.from(expectedSignature, "hex");

  if (
    actualBuffer.length !== expectedBuffer.length
  ) {
    return null;
  }

  if (
    !timingSafeEqual(
      actualBuffer,
      expectedBuffer
    )
  ) {
    return null;
  }

  return subscriberId;
}

// VALIDATE TOKEN FORMAT

export function isUnsubscribeTokenFormat(
  token: string
) {
  const legacyToken =
    /^[a-f0-9]{64}$/i.test(token);

  const signedToken =
    /^v1\.[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[a-f0-9]{64}$/i.test(
      token
    );

  return legacyToken || signedToken;
}