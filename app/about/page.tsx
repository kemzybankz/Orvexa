import type { Metadata } from "next";
import Link from "next/link";

import {
  Lightbulb,
  Globe2,
  ShieldCheck,
  BookOpen,
} from "lucide-react";

import InformationPage, {
  InformationSection,
} from "../../components/public/InformationPage";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About Us | Kloptic",
  description:
    "Discover Kloptic, our mission, editorial values and commitment to meaningful digital journalism.",
};

const values = [
  {
    icon: Lightbulb,
    title: "Curiosity",
    description:
      "We explore important questions and look beyond the obvious.",
  },
  {
    icon: ShieldCheck,
    title: "Integrity",
    description:
      "We aim for accuracy, transparency and responsible reporting.",
  },
  {
    icon: Globe2,
    title: "Perspective",
    description:
      "We examine how technology and innovation shape everyday life.",
  },
  {
    icon: BookOpen,
    title: "Accessibility",
    description:
      "We make complex subjects easier to understand.",
  },
];

export default function AboutPage() {
  return (
    <InformationPage
      label="About Us"
      title="Knowledge without boundaries."
      description="An independent digital publication exploring technology, innovation and the ideas shaping our future."
    >

      <InformationSection title="Who we are">

        <p>
          Kloptic is a digital publication created for
          curious minds who want to understand a rapidly
          changing world.
        </p>

        <p>
          We explore the intersection of technology,
          artificial intelligence, digital safety,
          business, innovation and modern digital life.
        </p>

        <p>
          Our goal is to provide meaningful insights
          that help readers make informed decisions,
          discover new perspectives and navigate change
          with confidence.
        </p>

      </InformationSection>

      <InformationSection title="Founder and publisher">
        <p>
          Kloptic was founded by Ekemini Ibanga, a Nigerian developer with a
          background in geology and data analysis. The publication brings together
          interests in technology, digital skills and practical problem solving.
        </p>
        <p>
          Kloptic Editorial is the publication’s collective byline, not the name
          of a specialist or a claim that every article was individually written
          by the founder. Learn how we approach sources, review and corrections
          in our <Link href="/editorial-policy">editorial policy</Link>.
        </p>
        <p>
          To suggest a topic, question a source or request a correction,
          please visit our <Link href="/contact">contact page</Link>.
        </p>
      </InformationSection>

      <InformationSection title="Our mission">

        <p>
          Our mission is to make valuable knowledge
          accessible through thoughtful, engaging and
          responsible digital publishing.
        </p>

        <p>
          We believe information should do more than
          attract attention. It should educate, inspire
          and improve understanding.
        </p>

        <blockquote className="info-quote">
          Know more. See further.
        </blockquote>

      </InformationSection>

      <InformationSection title="What we stand for">

        <div className="info-values-grid">

          {values.map((value) => {
            const Icon = value.icon;

            return (
              <div
                key={value.title}
                className="info-value-card"
              >

                <Icon size={25} />

                <h3>{value.title}</h3>

                <p>{value.description}</p>

              </div>
            );
          })}

        </div>

      </InformationSection>

      <InformationSection title="What we cover">

        <p>
          Our editorial coverage focuses on six
          interconnected areas:
        </p>

        <ul>
          <li>Technology and emerging digital trends.</li>
          <li>Artificial intelligence and automation.</li>
          <li>Cybersecurity and digital safety.</li>
          <li>Business and the digital economy.</li>
          <li>Modern digital lifestyles.</li>
          <li>Innovation and future possibilities.</li>
        </ul>

      </InformationSection>

      <InformationSection title="Editorial responsibility">

        <p>
          We aim to publish accurate, useful and
          independently considered content. We encourage
          readers to evaluate information critically
          and contact us when corrections are needed.
        </p>

        <p>
          Advertising and commercial relationships
          should not determine our editorial conclusions.
          Sponsored content will be identified where
          applicable.
        </p>

      </InformationSection>

    </InformationPage>
  );
}