import type { Metadata } from "next";
import Link from "next/link";
import InformationPage, { InformationSection } from "../../components/public/InformationPage";
export const metadata: Metadata = {
  title: "Editorial Policy and Standards | Kloptic",
  description: "Learn how Kloptic approaches sourcing, accuracy, corrections and editorial independence.",
  alternates: { canonical: "/editorial-policy" },
};
export default function EditorialPolicy() {
  return (
    <InformationPage label="Editorial Policy" title="How we approach our stories." description="Our standards for useful, trustworthy technology publishing.">
      <InformationSection title="Who publishes Kloptic">
        <p>Kloptic is an independent digital publication covering technology, AI, digital safety, business, digital life and innovation. Kloptic Editorial is the publication’s collective editorial byline; it does not imply that an article was written by a named specialist.</p>
      </InformationSection>
      <InformationSection title="Editorial accountability">
        <p>Our <Link href="/about">About page</Link> identifies the publisher. The collective byline should never be interpreted as a claim of professional certification or firsthand testing.</p>
      </InformationSection>
      <InformationSection title="Accuracy and sources">
        <p>Our editorial standard is to check important facts against relevant primary documentation and reliable references. We aim to distinguish established facts, estimates, opinions and illustrative examples. We avoid inventing interviews, experiences or evidence.</p>
      </InformationSection>
      <InformationSection title="Drafting and review">
        <p>Drafts may use AI-assisted research, writing or editing. Drafts should receive editorial review, including checks of facts, sources, originality, images and links, before publication. Articles in specialist fields are educational, not professional advice.</p>
      </InformationSection>
      <InformationSection title="Images and practical examples">
        <p>Illustrations and hypothetical scenarios are not evidence of a product test or field investigation. Our standard is to use images we are entitled to publish, identify illustrative material where its context could be misleading, and label actual measurements separately from examples.</p>
      </InformationSection>
      <InformationSection title="Independence and disclosure">
        <p>Advertising does not determine our editorial conclusions. Sponsored material and relevant commercial relationships should be identified clearly. We aim to separate advertising from the article itself.</p>
      </InformationSection>
      <InformationSection title="Corrections">
        <p>If you see an error, please use our <Link href="/contact">Contact page</Link> and provide the article URL and details. We aim to assess corrections and update information where necessary.</p>
      </InformationSection>
    </InformationPage>
  );
}
