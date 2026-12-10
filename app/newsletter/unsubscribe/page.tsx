import { isUnsubscribeTokenFormat } from "../../../lib/unsubscribe-token";
import type { Metadata } from "next";
import Link from "next/link";

import {
  MailX,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import { getPublicSettings } from "../../../lib/public-settings";

import SiteHeader from "../../../components/public/SiteHeader";

import UnsubscribeForm from "../../../components/public/UnsubscribeForm";

export const metadata: Metadata = {
  title: "Unsubscribe | Kloptic",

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

export default async function UnsubscribePage({
  searchParams,
}: Props) {
  const params = await searchParams;

  const settings = await getPublicSettings();

  const token =
    typeof params.token === "string"
      ? params.token
      : "";

  const validToken = isUnsubscribeTokenFormat(token);

  return (
    <main className="kloptic-public">

      <SiteHeader settings={settings} />

      <section className="newsletter-status-page">

        <div className="newsletter-status-card">

          <div className="newsletter-status-icon">

            {validToken ? (

              <MailX size={32} />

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
                Sorry to see you go<span>.</span>
              </h1>

              <p>
                If you no longer wish to receive
                our newsletter, confirm your
                decision below.
              </p>

              <UnsubscribeForm token={token} />

              <div className="newsletter-security-note">

                <ShieldCheck size={16} />

                Your email preferences are respected.

              </div>

            </>

          ) : (

            <>

              <h1>
                Invalid unsubscribe link<span>.</span>
              </h1>

              <p>
                Please use the unsubscribe link
                included in your newsletter email.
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
