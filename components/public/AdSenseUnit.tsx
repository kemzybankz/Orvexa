"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";

type Props = {
  publisherId: string;
  slotId: string;
};

type AdSenseWindow = Window & {
  adsbygoogle?: Record<string, unknown>[];
};

export default function AdSenseUnit({
  publisherId,
  slotId,
}: Props) {
  const adRef = useRef<HTMLModElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    const element = adRef.current;

    if (!element || initialized.current) return;

    function initialize() {
      if (
        !element ||
        initialized.current ||
        element.offsetWidth === 0 ||
        element.hasAttribute("data-adsbygoogle-status")
      ) {
        return;
      }

      initialized.current = true;

      try {
        const adWindow = window as AdSenseWindow;

        adWindow.adsbygoogle =
          adWindow.adsbygoogle || [];

        adWindow.adsbygoogle.push({});

      } catch {
        console.warn("Advertisement could not initialize.");
      }
    }

    const observer = new ResizeObserver(initialize);

    observer.observe(element);
    initialize();

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Script
        id="google-adsense"
        strategy="afterInteractive"
        async
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisherId}`}
        crossOrigin="anonymous"
      />

      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{
          display: "block",
          width: "100%",
        }}
        data-ad-client={publisherId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </>
  );
}
