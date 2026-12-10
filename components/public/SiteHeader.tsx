"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

import {
  Menu,
  X,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";

import SiteLogo from "./SiteLogo";
import ThemeToggle from "./ThemeToggle";
import SearchButton from "./SearchButton";

import type { SiteSettings } from "../../lib/settings";

type Props = {
  settings: SiteSettings;
};

const navigation = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Featured",
    href: "/#featured",
  },
  {
    label: "Latest articles",
    href: "/#latest",
  },
  {
    label: "Categories",
    href: "/#categories",
  },
  {
    label: "About",
    href: "/#about",
  },
];

export default function SiteHeader({
  settings,
}: Props) {
  const pathname = usePathname();

  const [openPath, setOpenPath] = useState<
    string | null
  >(null);

  const menuOpen = openPath === pathname;

  const siteName = settings.site_name || "Kloptic";

  function closeMenu() {
    setOpenPath(null);
  }

  function toggleMenu() {
    setOpenPath(
      menuOpen ? null : pathname
    );
  }

  // CLOSE MENU WITH ESCAPE KEY

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenPath(null);
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  // CLOSE MOBILE MENU ON DESKTOP

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(min-width: 901px)"
    );

    function handleResize() {
      if (mediaQuery.matches) {
        setOpenPath(null);
      }
    }

    mediaQuery.addEventListener(
      "change",
      handleResize
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleResize
      );
    };
  }, []);

  return (
    <header className="site-header kloptic-site-header">

      <div className="header-inner">

        {/* WEBSITE LOGO */}

        <div onClick={closeMenu}>

          <SiteLogo
            siteName={siteName}
            logoUrl={settings.logo_url}
          />

        </div>

        {/* DESKTOP NAVIGATION */}

        <nav
          className="desktop-nav"
          aria-label="Main navigation"
        >

          {navigation.map((item) => (

            <Link
              key={item.label}
              href={item.href}
              onClick={closeMenu}
            >
              {item.label}
            </Link>

          ))}

        </nav>

        {/* HEADER ACTIONS */}

        <div className="header-actions">

          <SearchButton />
          <ThemeToggle />

          <Link
            href="/#latest"
            className="header-button"
          >
            Explore stories

            <ArrowUpRight size={15} />

          </Link>

          {/* MOBILE HAMBURGER BUTTON */}

          <button
            type="button"
            className={`mobile-menu-button ${
              menuOpen ? "is-open" : ""
            }`}
            aria-label={
              menuOpen
                ? "Close navigation"
                : "Open navigation"
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={toggleMenu}
          >

            {menuOpen ? (

              <X size={22} strokeWidth={1.8} />

            ) : (

              <Menu size={22} strokeWidth={1.8} />

            )}

          </button>

        </div>

      </div>

      {/* MOBILE MENU BACKDROP */}

      {menuOpen && (

        <button
          type="button"
          className="mobile-menu-backdrop"
          aria-label="Close navigation"
          onClick={closeMenu}
          tabIndex={-1}
        />

      )}

      {/* MOBILE NAVIGATION */}

      <div
        id="mobile-navigation"
        className="mobile-navigation"
        hidden={!menuOpen}
      >

        <div className="mobile-navigation-inner">

          <div className="mobile-menu-heading">

            <span className="eyebrow">
              EXPLORE {siteName.toUpperCase()}
            </span>

            <h2>
              Navigation<span>.</span>
            </h2>

            <p>
              Discover stories, ideas and new perspectives.
            </p>

          </div>

          <nav aria-label="Mobile navigation">

            {navigation.map((item, index) => (

              <Link
                key={item.label}
                href={item.href}
                onClick={closeMenu}
                className="mobile-navigation-link"
              >

                <span className="mobile-link-number">

                  {String(index + 1).padStart(2, "0")}

                </span>

                <span className="mobile-link-label">

                  {item.label}

                </span>

                <ChevronRight
                  size={18}
                  strokeWidth={1.6}
                />

              </Link>

            ))}

          </nav>

          {/* MOBILE EXPLORE BUTTON */}

          <Link
            href="/#latest"
            onClick={closeMenu}
            className="primary-button mobile-explore-button"
          >

            Explore stories

            <ArrowUpRight size={17} />

          </Link>

          {/* MOBILE MENU FOOTER */}

          <div className="mobile-menu-footer">

            <span className="live-dot" />

            {settings.tagline ||
              "Know more. See further."}

          </div>

        </div>

      </div>

    </header>
  );
}
