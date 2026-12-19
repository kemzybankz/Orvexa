import Link from "next/link";
import type { ReactNode } from "react";

import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";

type Props = {
  label: string;
  title: string;
  description: string;
  children: ReactNode;
};

const links = [
  { label: "About Us", href: "/about" },
  { label: "Editorial Policy", href: "/editorial-policy" },
  { label: "Contact Us", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
];

export function InformationSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="info-section">
      <h2>{title}</h2>
      <div className="info-section-content">
        {children}
      </div>
    </section>
  );
}

export default function InformationPage({
  label,
  title,
  description,
  children,
}: Props) {
  return (
    <div className="info-page">

      <header className="info-header">
        <div className="info-container info-navigation">

          <Link href="/" className="info-brand">
            KLOPTIC<span>.</span>
            <small>KNOW MORE. SEE FURTHER.</small>
          </Link>

          <Link href="/" className="info-home-link">
            <ArrowLeft size={16} />
            Back to homepage
          </Link>

        </div>
      </header>

      <section className="info-hero">

        <div className="info-container">

          <div className="info-breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>{label}</span>
          </div>

          <div className="info-eyebrow">
            <span />
            THE KLOPTIC JOURNAL
          </div>

          <h1>{title}</h1>

          <p>{description}</p>

        </div>

      </section>

      <main className="info-container info-body">

        <article className="info-content">
          {children}
        </article>

        <aside className="info-sidebar">

          <div className="info-sidebar-card">

            <span className="info-small-label">
              EXPLORE KLOPTIC
            </span>

            <h3>Information</h3>

            <nav aria-label="Information pages">

              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={
                    label === link.label
                      ? "page"
                      : undefined
                  }
                  className={
                    label === link.label
                      ? "info-nav-active"
                      : ""
                  }
                >
                  {link.label}
                  <ArrowUpRight size={15} />
                </Link>
              ))}

            </nav>

          </div>

          <div className="info-editorial-card">

            <span>THE KLOPTIC PHILOSOPHY</span>

            <h3>
              Knowledge changes perspective.
            </h3>

            <p>
              Explore ideas, understand change,
              and stay informed in an evolving world.
            </p>

            <Link href="/">
              Explore our stories
              <ArrowUpRight size={16} />
            </Link>

          </div>

        </aside>

      </main>

      <footer className="info-footer">

        <div className="info-container">

          <Link href="/" className="info-brand">
            KLOPTIC<span>.</span>
          </Link>

          <p>Stay curious. Stay informed.</p>

          <nav aria-label="Footer navigation">

            {links.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}

          </nav>

          <small>
            © 2026 Kloptic.
            All rights reserved.
          </small>

        </div>

      </footer>

    </div>
  );
}
