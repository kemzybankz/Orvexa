"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Menu,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

type Props = {
  onMenuClick: () => void;
};

const pageNames: Record<string, string> = {
  "/admin": "Overview",
  "/admin/articles": "All articles",
  "/admin/articles/new": "Write article",
  "/admin/articles/edit": "Edit article",
  "/admin/drafts": "Drafts",
  "/admin/media": "Media library",
  "/admin/categories": "Categories",
  "/admin/analytics": "Analytics",
  "/admin/seo": "SEO Centre",
  "/admin/settings": "Settings",
};

export default function AdminHeader({
  onMenuClick,
}: Props) {
  const pathname = usePathname();

  const pageName = pageNames[pathname] || "Workspace";

  return (
    <header className="sticky top-0 z-30 h-[66px] bg-[#080f1e] border-b border-slate-800 flex items-center justify-between px-[20px] md:px-[28px]">

      {/* BREADCRUMB */}

      <div className="flex items-center gap-[12px] min-w-0">

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="lg:hidden text-slate-400 hover:text-white"
        >
          <Menu size={23} />
        </button>

        <Link
          href="/admin"
          className="hidden sm:block text-[12px] text-slate-500 hover:text-[#d5ad65]"
        >
          Workspace
        </Link>

        <ChevronRight
          size={14}
          className="hidden sm:block text-slate-600"
        />

        <span className="text-[13px] font-medium text-white truncate">
          {pageName}
        </span>

      </div>

      {/* HEADER ACTIONS */}

      <div className="flex items-center gap-[16px]">

        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:flex items-center gap-[8px] text-[12px] text-slate-400 hover:text-[#d5ad65]"
        >

          View website

          <ExternalLink size={14} />

        </Link>

        <div className="hidden sm:block w-px h-[24px] bg-slate-800" />

        <div className="w-[34px] h-[34px] rounded-full bg-[#d5ad65] text-[#080f1e] flex items-center justify-center font-bold text-[13px]">
          O
        </div>

      </div>

    </header>
  );
}