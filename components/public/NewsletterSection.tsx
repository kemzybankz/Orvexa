"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

import {
  Mail,
  ArrowRight,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

type Props = {
  siteName: string;
};

export default function NewsletterSection({
  siteName,
}: Props) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubscribe(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setSuccess(false);

    const emailAddress = email.trim().toLowerCase();

    // VALIDATE EMAIL

    if (
      !emailAddress ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress)
    ) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      // SEND SUBSCRIPTION REQUEST

      const response = await fetch(
        "/api/newsletter/subscribe",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: emailAddress,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to process your subscription."
        );
      }

      setSuccess(true);
      setEmail("");

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      className="newsletter-section"
      id="newsletter"
    >

      <div className="newsletter-inner">

        {/* NEWSLETTER ICON */}

        <div className="newsletter-mail-icon">
          <Mail size={28} strokeWidth={1.6} />
        </div>

        <span className="eyebrow">

          THE {siteName.toUpperCase()} NEWSLETTER

        </span>

        <h2>
          Stay curious. Stay informed.
        </h2>

        <p className="newsletter-description">

          Fresh perspectives, insightful articles
          and discoveries delivered straight
          to your inbox.

        </p>

        {/* SUCCESS MESSAGE */}

        {success ? (

          <div
            className="newsletter-form-success"
            role="status"
          >

            <CheckCircle2 size={30} />

            <h3>
              Thank you for your interest!
            </h3>

            <p>
              If your email is eligible, you will
              receive a confirmation link shortly.
              Please check your inbox and spam folder.
            </p>

            <button
              type="button"
              className="text-link"
              onClick={() => setSuccess(false)}
            >
              Use another email address
            </button>

          </div>

        ) : (

          <>

            {/* SUBSCRIPTION FORM */}

            <form
              onSubmit={handleSubscribe}
              className="newsletter-subscribe-form"
            >

              <div className="newsletter-input-wrapper">

                <Mail size={19} strokeWidth={1.7} />

                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                  }}
                  placeholder="Enter your email address"
                  aria-label="Email address"
                  autoComplete="email"
                  maxLength={254}
                  disabled={loading}
                  required
                />

              </div>

              <button
                type="submit"
                className="primary-button"
                disabled={loading || !email.trim()}
              >

                {loading ? (

                  <>
                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />

                    Subscribing...
                  </>

                ) : (

                  <>
                    Subscribe

                    <ArrowRight size={17} />
                  </>

                )}

              </button>

            </form>

            {/* ERROR MESSAGE */}

            {error && (

              <div
                className="newsletter-form-error"
                role="alert"
              >

                <AlertCircle size={18} />

                <span>{error}</span>

              </div>

            )}

            {/* PRIVACY INFORMATION */}

            <div className="newsletter-privacy-note">

              <ShieldCheck size={15} />

              <span>
                No spam. Unsubscribe at any time.
              </span>

            </div>

            <p className="newsletter-consent">

              By subscribing, you agree to receive
              newsletter emails from {siteName}. Read
              our{" "}

              <Link href="/privacy">
                Privacy policy
              </Link>

              .

            </p>

          </>

        )}

      </div>

    </section>
  );
}