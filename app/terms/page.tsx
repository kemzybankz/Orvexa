import type { Metadata } from "next";
import Link from "next/link";

import InformationPage, {
  InformationSection,
} from "../../components/public/InformationPage";

export const metadata: Metadata = {
  alternates: { canonical: "/terms" },
  title: "Terms and Conditions | Kloptic",
  description:
    "Read the terms governing access to and use of the Kloptic website and its content.",
};

export default function TermsPage() {
  return (
    <InformationPage
      label="Terms & Conditions"
      title="Terms of use."
      description="The principles and conditions governing your use of the Kloptic website and its services."
    >

      <p className="info-updated">
        Last updated: December 5, 2026
      </p>

      <InformationSection title="1. Acceptance of terms">

        <p>
          These Terms and Conditions apply to access
          and use of Kloptic, its articles, newsletter
          and related website services.
        </p>

        <p>
          By using this website, you agree to these
          terms to the extent permitted by applicable law.
        </p>

      </InformationSection>

      <InformationSection title="2. Website content">

        <p>
          Kloptic publishes information for general
          educational, informational and editorial
          purposes.
        </p>

        <p>
          We aim to provide accurate and useful
          information, but content may become outdated
          or contain errors.
        </p>

        <p>
          Our content should not be treated as a
          substitute for qualified professional advice,
          particularly in financial, medical, legal
          or security-related matters.
        </p>

      </InformationSection>

      <InformationSection title="3. Intellectual property">

        <p>
          Original content, branding, graphics and
          website design are protected by applicable
          intellectual property rights, except where
          otherwise indicated.
        </p>

        <p>
          Third-party materials remain the property
          of their respective rights holders.
        </p>

        <p>
          Readers may share links to our articles.
          Reproduction or redistribution of substantial
          portions of protected content requires
          permission unless permitted by law.
        </p>

      </InformationSection>

      <InformationSection title="4. Acceptable use">

        <p>
          Visitors must not use Kloptic to:
        </p>

        <ul>
          <li>Conduct unlawful or fraudulent activities.</li>

          <li>
            Distribute malicious software or attempt
            unauthorised access.
          </li>

          <li>
            Interfere with website availability
            or infrastructure.
          </li>

          <li>
            Misuse personal information belonging
            to other individuals.
          </li>

          <li>
            Infringe applicable intellectual
            property rights.
          </li>
        </ul>

      </InformationSection>

      <InformationSection title="5. External links">

        <p>
          Kloptic may link to third-party websites,
          products, services and resources.
        </p>

        <p>
          Such links do not necessarily constitute
          an endorsement. Third-party services are
          subject to their own terms and policies.
        </p>

      </InformationSection>

      <InformationSection title="6. Advertising and partnerships">

        <p>
          Kloptic may generate revenue through
          advertisements, sponsorships, affiliate
          relationships or other commercial arrangements.
        </p>

        <p>
          Commercial content and relevant affiliate
          relationships will be disclosed where
          applicable.
        </p>

      </InformationSection>

      <InformationSection title="7. Newsletter communications">

        <p>
          Newsletter subscriptions are voluntary.
          Subscribers may unsubscribe using the
          provided unsubscribe links.
        </p>

        <p>
          We may modify or discontinue newsletter
          services as our publication evolves.
        </p>

      </InformationSection>

      <InformationSection title="8. Website availability">

        <p>
          We aim to maintain a reliable website,
          but availability may be affected by
          maintenance, technical issues and
          circumstances outside our control.
        </p>

      </InformationSection>

      <InformationSection title="9. Limitation of liability">

        <p>
          To the extent permitted by applicable law,
          Kloptic does not guarantee the completeness,
          accuracy or uninterrupted availability of
          website content.
        </p>

        <p>
          Nothing in these terms excludes rights or
          liabilities that cannot lawfully be excluded.
        </p>

      </InformationSection>

      <InformationSection title="10. Privacy">

        <p>
          Our handling of personal information is
          described in our{" "}
          <Link href="/privacy">
            Privacy Policy
          </Link>
          .
        </p>

      </InformationSection>

      <InformationSection title="11. Changes to these terms">

        <p>
          These terms may be updated periodically.
          The current version will remain available
          on this page.
        </p>

      </InformationSection>

      <InformationSection title="12. Applicable law">

        <p>
          These terms are subject to applicable law,
          including Nigerian law where relevant,
          without limiting mandatory protections
          available to users in other jurisdictions.
        </p>

      </InformationSection>

      <InformationSection title="13. Contact">

        <p>
          If you have questions about these terms,
          please visit our{" "}
          <Link href="/contact">
            Contact Us page
          </Link>
          .
        </p>

      </InformationSection>

    </InformationPage>
  );
}