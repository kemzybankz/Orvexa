import type { Metadata } from "next";
import Link from "next/link";

import {
  Mail,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import { getPublicSettings } from "../../../lib/public-settings";
import SiteHeader from "../../../components/public/SiteHeader";
import ConfirmSubscription from "../../../components/public/ConfirmSubscription";

export const metadata: Metadata = {
  title: "Confirm subscription | Kloptic",
  robots: {
    index: false,
    follow: false,
  },
  referrer: "no-referrer",
};

type Props = {
  searchParams: Promise<{
    token?: string;
  }>;
};

export default async function ConfirmPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  const settings = await getPublicSettings();

  const token =
    typeof params.token === "string"
      ? params.token
      : "";

  const validToken = /^[a-f0-9]{64}$/.test(token);

  return (
    <main className="kloptic-public">

      <SiteHeader settings={settings} />

      <section className="newsletter-status-page">

        <div className="newsletter-status-card">

          <div className="newsletter-status-icon">

            {validToken ? (
              <Mail size={32} />
            ) : (
              <AlertCircle size={32} />
            )}

          </div>

          <span className="eyebrow">
            THE {settings.site_name.toUpperCase()} NEWSLETTER
          </span>

          {validToken ? (

            <>
              <h1>
                Confirm your subscription<span>.</span>
              </h1>

              <p>
                Confirm your email address to join
                our community of curious readers.
              </p>

              <ConfirmSubscription token={token} />

              <div className="newsletter-security-note">

                <ShieldCheck size={16} />

                Your email address is kept private.

              </div>
            </>

          ) : (

            <>
              <h1>
                Invalid confirmation link<span>.</span>
              </h1>

              <p>
                This confirmation link is missing
                or invalid. Please subscribe again.
              </p>

              <Link
                href="/"
                className="primary-button"
              >
                Return to homepage
              </Link>
            </>

          )}

        </div>

      </section>

    </main>
  );
}