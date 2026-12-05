"use client";

import { useState } from "react";
import Link from "next/link";

import {
  MailX,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  ArrowRight,
} from "lucide-react";

export default function UnsubscribeForm({
  token,
}: {
  token: string;
}) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function unsubscribe() {
    if (loading || success) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/newsletter/unsubscribe",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({ token }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to unsubscribe."
        );
      }

      setSuccess(true);

      // REMOVE TOKEN FROM ADDRESS BAR

      window.history.replaceState(
        null,
        "",
        "/newsletter/unsubscribe"
      );

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );

    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="newsletter-confirm-success">

        <CheckCircle2 size={45} />

        <h2>Successfully unsubscribed.</h2>

        <p>
          You will no longer receive newsletters
          from us. Thank you for being part of
          our community.
        </p>

        <p>
          You are always welcome to subscribe
          again whenever you wish.
        </p>

        <Link
          href="/"
          className="primary-button"
        >
          Return to homepage
          <ArrowRight size={17} />
        </Link>

      </div>
    );
  }

  return (
    <div className="newsletter-confirm-actions">

      {error && (

        <div
          role="alert"
          className="newsletter-confirm-error"
        >

          <AlertCircle size={19} />

          <span>{error}</span>

        </div>

      )}

      <button
        type="button"
        disabled={loading}
        onClick={unsubscribe}
        className="newsletter-unsubscribe-button"
      >

        {loading ? (

          <>
            <LoaderCircle
              size={18}
              className="animate-spin"
            />

            Unsubscribing...
          </>

        ) : (

          <>
            <MailX size={18} />

            Confirm unsubscribe
          </>

        )}

      </button>

      <Link
        href="/"
        className="text-link"
      >
        Cancel and return to homepage
      </Link>

    </div>
  );
}