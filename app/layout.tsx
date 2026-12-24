import { ADSENSE_PUBLISHER_ID } from "../lib/adsense-account";
import { getSiteUrl, getRobots } from "../lib/seo";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { getPublicSettings } from "../lib/public-settings";
import ThemeProvider from "../components/public/ThemeProvider";

import AnalyticsConsent from "../components/public/AnalyticsConsent";
import "./globals.css";
export const dynamic = "force-dynamic";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();

  const siteName = settings.site_name || "Kloptic";

  const title =
    settings.meta_title ||
    `${siteName} - ${settings.tagline}`;

  const description =
    settings.meta_description ||
    settings.site_description;

  return {
    metadataBase: new URL(getSiteUrl()),
    robots: getRobots(),
    title,
    description,

    alternates: {
      types: {
        "application/rss+xml": "/rss.xml",
      },
    },

    applicationName: siteName,
    creator: siteName,
    publisher: siteName,

    other: {
      "google-adsense-account": ADSENSE_PUBLISHER_ID,
    },

    icons: {
      icon: [
        {
          url: "/site-icon",
        },
      ],
      shortcut: "/site-icon",
      apple: "/site-icon",
    },

    openGraph: {
      title,
      description,
      siteName,
      type: "website",
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">

        <ThemeProvider>
          {children}
          <AnalyticsConsent />
        </ThemeProvider>

      </body>
    </html>
  );
}
