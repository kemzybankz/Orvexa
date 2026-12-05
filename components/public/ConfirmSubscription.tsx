"use client";

import { useState } from "react";
import Link from "next/link";

import {
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  ArrowRight,
} from "lucide-react";

export default function ConfirmSubscription({
  token,
}: {
  token: string;
}) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function confirmSubscription() {
    if (loading || success) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/newsletter/confirm",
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
          data.message ||
            "Unable to confirm subscription."
        );
      }

      setSuccess(true);

      // REMOVE USED TOKEN FROM ADDRESS BAR

      window.history.replaceState(
        null,
        "",
        "/newsletter/confirm"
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

        <h2>You're subscribed!</h2>

        <p>
          Welcome to our community.
          Stay curious and stay informed.
        </p>

        <Link
          href="/"
          className="primary-button"
        >
          Explore our stories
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
        onClick={confirmSubscription}
        className="primary-button"
      >

        {loading ? (

          <>
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
            Confirming...
          </>

        ) : (

          <>
            Confirm my subscription
            <ArrowRight size={18} />
          </>

        )}

      </button>

      <Link
        href="/"
        className="text-link"
      >
        Return to homepage
      </Link>

    </div>
  );
}