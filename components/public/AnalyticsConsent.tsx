"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import styles from "./AnalyticsConsent.module.css";

const ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";
const ENABLED = process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true" && /^G-[A-Z0-9]+$/.test(ID);
const KEY = "orvexa-analytics-consent-v1";
type Choice = "accepted" | "rejected" | "undecided";
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; [key: `ga-disable-${string}`]: boolean | undefined };
const allowed = (path: string) => /^(\/|\/(about|contact|privacy|terms)|\/articles\/[a-zA-Z0-9_-]+)\/?$/.test(path);
function disable(value: boolean) { (window as unknown as AnalyticsWindow)[`ga-disable-${ID}`] = value; }
function clearCookies() {
  for (const entry of document.cookie.split(";")) {
    const name = entry.split("=")[0].trim();
    if (!/^(_ga($|_)|_gid$|_gat($|_))/.test(name)) continue;
    document.cookie = `${name}=; Max-Age=0; Path=/`;
    const parts = location.hostname.split(".");
    for (let i = 0; i < parts.length - 1; i++) {
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${parts.slice(i).join(".")}`;
    }
  }
}
export default function AnalyticsConsent() {
  const pathname = usePathname() || "";
  const publicPage = allowed(pathname) && !pathname.startsWith("//");
  const [choice, setChoice] = useState<Choice>("undecided");
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const lastPage = useRef("");
  useEffect(() => {
    if (!ENABLED) return;
    disable(true);
    const read = () => {
      let stored: string | null = null;
      try { stored = localStorage.getItem(KEY); } catch { /* no persistent storage */ }
      if (stored !== "accepted") disable(true);
      setChoice(stored === "accepted" || stored === "rejected" ? stored : "undecided");
      setReady(true);
    };
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);
  useEffect(() => {
    if (!ENABLED || !ready) return;
    if (!publicPage || choice !== "accepted" || !allowed(location.pathname)) {
      disable(true); lastPage.current = ""; return;
    }
    const w = window as unknown as AnalyticsWindow;
    disable(false);
    if (!w.gtag) {
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () { w.dataLayer!.push(arguments); };
      w.gtag("consent", "default", {analytics_storage:"granted", ad_storage:"denied", ad_user_data:"denied", ad_personalization:"denied"});
      w.gtag("js", new Date());
      w.gtag("config", ID, {send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false, page_location:location.origin + pathname, page_referrer:""});
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ID)}`;
      document.head.appendChild(script);
    }
    if (lastPage.current !== pathname) {
      w.gtag("consent", "update", {analytics_storage:"granted"});
      w.gtag("event", "page_view", {send_to:ID, page_location:location.origin + pathname, page_referrer:"", page_title:document.title});
      lastPage.current = pathname;
    }
    return () => disable(true);
  }, [choice, pathname, publicPage, ready]);
  function choose(next: Choice) {
    if (next === "rejected") {
      disable(true);
      clearCookies();
    }
    try { localStorage.setItem(KEY, next); } catch { /* session-only choice */ }
    setChoice(next); setOpen(false);
    if (next === "rejected" && (window as unknown as AnalyticsWindow).gtag) window.location.reload();
  }
  if (!ENABLED || !ready || !publicPage) return null;
  return <aside className={styles.container} aria-label="Analytics preferences">
    {choice === "undecided" || open ? <section className={styles.panel} aria-labelledby="analytics-heading">
      <h2 id="analytics-heading">Your privacy, your choice</h2>
      <p>Optional analytics helps Kloptic understand which articles readers find useful. You can accept or decline without affecting access to our website.</p>
      <a href="/privacy">Privacy policy</a>
      <div className={styles.actions}>
        <button type="button" onClick={() => choose("rejected")}>Reject analytics</button>
        <button type="button" onClick={() => choose("accepted")}>Accept analytics</button>
      </div>
      {open && choice !== "undecided" && <button type="button" className={styles.close} onClick={() => setOpen(false)}>Close preferences</button>}
    </section> : <button className={styles.preference} type="button" onClick={() => setOpen(true)}>Analytics preferences</button>}
  </aside>;
}

