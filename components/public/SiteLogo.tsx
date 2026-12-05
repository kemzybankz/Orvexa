/* eslint-disable @next/next/no-img-element */

import Link from "next/link";

type Props = {
  siteName: string;
  logoUrl?: string;
  footer?: boolean;
};

export default function SiteLogo({
  siteName,
  logoUrl,
  footer = false,
}: Props) {
  return (
    <Link
      href="/"
      aria-label={`${siteName} homepage`}
      className={`logo ${footer ? "footer-logo" : ""}`}
    >
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={siteName}
          className="max-w-[180px] max-h-[42px] w-auto object-contain"
        />
      ) : (
        <>
          {siteName.toUpperCase()}
          <span>.</span>
        </>
      )}
    </Link>
  );
}