import type { Metadata } from "next";
import Link from "next/link";

import {
  Mail,
  MessageSquare,
  Newspaper,
  BriefcaseBusiness,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

import InformationPage, {
  InformationSection,
} from "../../components/public/InformationPage";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact Us | Kloptic",
  description:
    "Contact Kloptic for editorial enquiries, corrections, advertising, partnerships and general feedback.",
};

const enquiries = [
  {
    icon: MessageSquare,
    title: "General enquiries",
    description:
      "Questions, suggestions and feedback about Kloptic.",
    subject: "General enquiry",
  },
  {
    icon: Newspaper,
    title: "Editorial enquiries",
    description:
      "Story suggestions, corrections and editorial feedback.",
    subject: "Editorial enquiry",
  },
  {
    icon: BriefcaseBusiness,
    title: "Advertising & partnerships",
    description:
      "Commercial opportunities and brand collaborations.",
    subject: "Advertising and partnership enquiry",
  },
  {
    icon: ShieldCheck,
    title: "Privacy concerns",
    description:
      "Personal information, newsletter and privacy requests.",
    subject: "Privacy enquiry",
  },
];

export default function ContactPage() {
  const email =
    process.env.CONTACT_EMAIL || "";

  return (
    <InformationPage
      label="Contact Us"
      title="Let's start a conversation."
      description="We welcome your questions, ideas, feedback and opportunities to work together."
    >

      <InformationSection title="Get in touch">

        <p>
          Whether you have a question about an article,
          want to suggest a story or are interested in
          working with Kloptic, we would like to hear
          from you.
        </p>

        <div className="info-contact-banner">

          <Mail size={28} />

          <div>

            <small>CONTACT KLOPTIC</small>

            {email ? (
              <a href={`mailto:${email}`}>
                {email}
              </a>
            ) : (
              <p>
                Our contact email is being configured.
              </p>
            )}

          </div>

        </div>

      </InformationSection>

      <InformationSection title="How can we help?">

        <div className="info-values-grid">

          {enquiries.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="info-value-card"
              >

                <Icon size={24} />

                <h3>{item.title}</h3>

                <p>{item.description}</p>

                {email && (
                  <a
                    className="info-contact-link"
                    href={`mailto:${email}?subject=${encodeURIComponent(
                      item.subject
                    )}`}
                  >
                    Send enquiry
                    <ArrowUpRight size={14} />
                  </a>
                )}

              </div>
            );
          })}

        </div>

      </InformationSection>

      <InformationSection title="Editorial corrections">

        <p>
          If you believe an article contains inaccurate
          or outdated information, please include the
          article title, its URL and details of the
          requested correction when contacting us.
        </p>

      </InformationSection>

      <InformationSection title="Before contacting us">

        <p>
          For questions about personal information,
          newsletter subscriptions or website usage,
          please review our{" "}
          <Link href="/privacy">
            Privacy Policy
          </Link>
          {" "}and{" "}
          <Link href="/terms">
            Terms and Conditions
          </Link>.
        </p>

        <p>
          Please avoid including passwords, financial
          credentials or other sensitive information
          in your messages.
        </p>

      </InformationSection>

    </InformationPage>
  );
}