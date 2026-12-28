import type { Metadata } from "next";
import Link from "next/link";

import InformationPage, {
  InformationSection,
} from "../../components/public/InformationPage";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "Privacy Policy | Kloptic",
  description:
    "Learn how Kloptic collects, uses, protects and manages personal information.",
};

export default function PrivacyPage() {
  return (
    <InformationPage
      label="Privacy Policy"
      title="Your privacy matters."
      description="Understand how information is collected, used and protected when you interact with Kloptic."
    >

      <p className="info-updated">
        Last updated: December 6, 2026
      </p>

      <InformationSection title="1. Introduction">

        <p>
          This Privacy Policy describes how Kloptic
          handles personal information collected through
          our website, newsletter and communications.
        </p>

      </InformationSection>

      <InformationSection title="2. Information we collect">

        <p>
          Depending on how you interact with our
          website, information may include:
        </p>

        <ul>
          <li>
            Email addresses provided when subscribing
            to our newsletter.
          </li>

          <li>
            Information voluntarily provided through
            email communications.
          </li>

          <li>
            Technical information processed by our
            hosting and service providers, such as IP
            addresses and request information.
          </li>

          <li>
            Website usage and article viewing
            information.
          </li>

          <li>
            Browser storage used for website preferences
            and functionality.
          </li>
        </ul>

      </InformationSection>

      <InformationSection title="3. How we use information">

        <ul>
          <li>Operate and maintain the website.</li>
          <li>Send requested newsletter communications.</li>
          <li>Respond to enquiries and feedback.</li>
          <li>Understand and improve website performance.</li>
          <li>Protect against abuse and security threats.</li>
          <li>Comply with applicable legal obligations.</li>
        </ul>

      </InformationSection>

      <InformationSection title="4. Newsletter subscriptions">

        <p>
          When you subscribe to our newsletter,
          we collect your email address and subscription
          information.
        </p>

        <p>
          We use an email confirmation process to
          establish your subscription. Newsletter
          recipients can unsubscribe using the link
          included in our communications.
        </p>

        <p>
          Limited subscription and suppression records
          may be retained to honour unsubscribe requests,
          prevent unwanted communications and maintain
          delivery records.
        </p>

      </InformationSection>

      <InformationSection title="5. Cookies and browser storage">

        <p>
          Kloptic uses or may use browser storage
          technologies to support website functionality,
          theme preferences, security and analytics.
        </p>

        <p>
          You can manage browser storage and cookies
          through your browser settings. Disabling
          certain technologies may affect website
          functionality.
        </p>

      </InformationSection>

      <InformationSection title="Browser-based tools">
        <p>Kloptic’s free tools perform calculations, file processing and sample-text checks in your browser. The tools do not send their input values or generated files to our server and do not store them in an account. Avoid using real passwords or confidential samples. Normal requests for website pages may still be processed by our hosting provider, and the ordinary analytics preferences described below remain relevant to website visits.</p>
      </InformationSection>
      <InformationSection title="Optional website analytics">
        <p>When enabled, Google Analytics 4 helps us understand visits, article popularity, approximate location, device type and engagement. We load this service only after you accept optional analytics. Google may process browser identifiers, cookies and technical information. We do not intentionally send newsletter tokens, account details or search query parameters to Google Analytics.</p>
        <p>You can decline analytics without losing access to articles. Use the Analytics preferences button on public pages to change your choice or withdraw consent. Withdrawal stops future analytics collection in this browser and removes accessible Google Analytics cookies; it does not automatically delete information previously collected.</p>
        <p>Learn more in <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google’s privacy policy</a> and <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">how Google uses information from partner sites</a>.</p>
        <p>Our existing article-view counts are separate from optional Google Analytics.</p>
      </InformationSection>

      <InformationSection title="6. Advertising">

        <p>
          Kloptic may display third-party advertising,
          including advertisements provided through
          Google AdSense, when advertising services
          are enabled.
        </p>

        <p>
          Advertising providers may use cookies,
          web beacons, IP addresses and other
          identifiers to serve advertisements,
          measure performance and personalise ads
          where permitted.
        </p>

        <p>
          Where required, we will request appropriate
          consent before using advertising technologies.
        </p>

        <p>
          Learn more about{" "}
          <a
            href="https://policies.google.com/technologies/partner-sites"
            target="_blank"
            rel="noopener noreferrer"
          >
            how Google uses information from partner
            websites
          </a>
          .
        </p>

        <p>
          You can also manage Google advertising
          preferences through{" "}
          <a
            href="https://myadcenter.google.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google My Ad Center
          </a>
          .
        </p>

      </InformationSection>

      <InformationSection title="7. Third-party service providers">

        <p>
          We use third-party services to support
          website operations, including database
          infrastructure, email delivery and hosting.
        </p>

        <p>
          Our technical infrastructure includes
          Supabase and Resend. Additional providers,
          including hosting and advertising services,
          may be used as the website develops.
        </p>

        <p>
          Information may be processed outside your
          country of residence, subject to applicable
          data protection requirements.
        </p>

      </InformationSection>

      <InformationSection title="8. Legal grounds for processing">

        <p>
          Depending on the activity and applicable law,
          personal information may be processed based
          on consent, legitimate interests, compliance
          with legal obligations or the provision of
          requested services.
        </p>

        <p>
          Where processing relies on consent,
          you may withdraw that consent.
        </p>

      </InformationSection>

      <InformationSection title="9. Data retention and security">

        <p>
          Personal information is retained for as long
          as reasonably necessary for the purposes
          described in this policy, including applicable
          legal, operational and security requirements.
        </p>

        <p>
          We aim to apply appropriate safeguards to
          protect personal information. However,
          no internet-based service can guarantee
          absolute security.
        </p>

      </InformationSection>

      <InformationSection title="10. Your privacy rights">

        <p>
          Subject to applicable law, you may have
          the right to:
        </p>

        <ul>
          <li>Access your personal information.</li>
          <li>Request correction of inaccurate information.</li>
          <li>Request deletion of personal information.</li>
          <li>Object to or restrict certain processing.</li>
          <li>Withdraw consent.</li>
          <li>Request data portability where applicable.</li>
          <li>
            Lodge a complaint with an appropriate
            data protection authority.
          </li>
        </ul>

        <p>
          In Nigeria, information about data protection
          rights and complaints is available through the{" "}
          <a
            href="https://ndpc.gov.ng/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Nigeria Data Protection Commission
          </a>
          .
        </p>

      </InformationSection>

      <InformationSection title="11. Children's privacy">

        <p>
          Kloptic is intended for a general audience
          and is not specifically directed at children.
          We do not intend to knowingly collect
          children’s personal information without
          appropriate authorisation where required.
        </p>

      </InformationSection>

      <InformationSection title="12. External websites">

        <p>
          Our articles may contain links to other
          websites. Their privacy practices are governed
          by their own policies.
        </p>

      </InformationSection>

      <InformationSection title="13. Changes to this policy">

        <p>
          This policy may be updated as our website,
          services and applicable requirements change.
          The latest version will be published here.
        </p>

      </InformationSection>

      <InformationSection title="14. Contact us">

        <p>
          For privacy enquiries or requests concerning
          personal information, please visit our{" "}
          <Link href="/contact">
            Contact Us page
          </Link>
          .
        </p>

      </InformationSection>

    </InformationPage>
  );
}