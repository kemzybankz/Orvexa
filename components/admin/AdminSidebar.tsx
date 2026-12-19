"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  CalendarClock,
  LayoutDashboard,
  Files,
  SquarePen,
  FileText,
  Image,
  FolderOpen,
  ChartNoAxesColumn,
  Settings,
  Globe,
  LogOut,
  X,
  Users,
  Mail,
  Share2,
} from "lucide-react";

import { createClient } from "../../lib/supabase/client";

const workspace = [
  {
    label: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "All articles",
    href: "/admin/articles",
    icon: Files,
  },
  {
    label: "Write article",
    href: "/admin/articles/new",
    icon: SquarePen,
  },
  {
    label: "Drafts",
    href: "/admin/drafts",
    icon: FileText,
  },

  {
  label: "Scheduled articles",
    href: "/admin/articles/scheduled",
    icon: CalendarClock,
  },
  {
    label: "Subscribers",
  href: "/admin/subscribers",
  icon: Users,
  enabled: true,
},
];

const management = [
  { label: "Social Media", href: "/admin/social", icon: Share2, enabled: true },

    {
  label: "Campaigns",
  href: "/admin/campaigns",
  icon: Mail,
  enabled: true,
},
  {
    label: "Media library",
    href: "/admin/media",
    icon: Image,
    enabled: true,
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: FolderOpen,
    enabled: true,
  },
  {
    label: "Analytics",
    href: "/admin/analytics",
    icon: ChartNoAxesColumn,
    enabled: true,
  },
  {
    label: "SEO Centre",
    href: "/admin/seo",
    icon: ChartNoAxesColumn,
    enabled: true,
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
    enabled: true,
  },
];

type Props = {
  onClose: () => void;
};

export default function AdminSidebar({
  onClose,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    const supabase = createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    router.replace("/admin/login");
    router.refresh();
  }

  function isActive(href: string) {
    return (
      pathname === href ||
      (
        href === "/admin/articles" &&
        pathname.startsWith("/admin/articles/edit")
      )
    );
  }

  const activeClass =
    "bg-[#d5ad65] text-[#080f1e]";

  const inactiveClass =
    "text-slate-400 hover:bg-[#192438] hover:text-white";

  const navClass =
    "flex items-center gap-[12px] px-[14px] py-[12px] rounded-lg text-[13px] font-medium transition";

  return (
    <div className="flex flex-col h-full bg-[#101a2c] text-white">

      {/* BRAND */}

      <div className="flex items-center justify-between px-[24px] py-[28px]">

        <Link href="/admin" onClick={onClose}>

          <span className="text-[26px] font-bold tracking-tight text-white">
            KLOPTIC<span className="text-[#d5ad65]">.</span>
          </span>

          <p className="text-[9px] tracking-[2px] text-slate-500 mt-[5px]">
            EDITORIAL WORKSPACE
          </p>

        </Link>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="lg:hidden text-slate-400"
        >
          <X size={22} />
        </button>

      </div>

      {/* NAVIGATION */}

      <nav className="flex-1 overflow-y-auto px-[16px] py-[16px]">

        <p className="text-[10px] font-semibold tracking-widest text-slate-500 px-[12px] mb-[12px]">
          WORKSPACE
        </p>

        <div className="flex flex-col gap-[5px]">

          {workspace.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={
                  isActive(item.href) ? "page" : undefined
                }
                className={`${navClass} ${
                  isActive(item.href)
                    ? activeClass
                    : inactiveClass
                }`}
              >

                <Icon size={18} strokeWidth={1.8} />

                {item.label}

              </Link>
            );
          })}

        </div>

        {/* MANAGEMENT */}

        <p className="text-[10px] font-semibold tracking-widest text-slate-500 px-[12px] mt-[36px] mb-[12px]">
          MANAGEMENT
        </p>

        <div className="flex flex-col gap-[5px]">

          {management.map((item) => {
            const Icon = item.icon;

            if (!item.enabled) {
              return (
                <button
                  key={item.href}
                  type="button"
                  disabled
                  className="flex items-center gap-[12px] px-[14px] py-[12px] rounded-lg text-[13px] text-slate-500 text-left cursor-not-allowed"
                >

                  <Icon size={18} strokeWidth={1.8} />

                  <span className="flex-1">
                    {item.label}
                  </span>

                  <span className="text-[9px] text-slate-600">
                    SOON
                  </span>

                </button>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={
                  isActive(item.href) ? "page" : undefined
                }
                className={`${navClass} ${
                  isActive(item.href)
                    ? activeClass
                    : inactiveClass
                }`}
              >

                <Icon size={18} strokeWidth={1.8} />

                {item.label}

              </Link>
            );
          })}

        </div>

      </nav>

      {/* BOTTOM NAVIGATION */}

      <div className="border-t border-slate-800 p-[16px]">

        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-[12px] px-[14px] py-[12px] text-[13px] text-slate-400 hover:text-white"
        >

          <Globe size={18} />

          View website

        </Link>

        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-[12px] px-[14px] py-[12px] w-full text-[13px] text-slate-400 hover:text-red-400"
        >

          <LogOut size={18} />

          Sign out

        </button>

        <div className="flex items-center gap-[12px] border-t border-slate-800 mt-[12px] pt-[20px] px-[8px]">

          <div className="w-[38px] h-[38px] rounded-full bg-[#d5ad65] text-[#080f1e] flex items-center justify-center font-bold">
            O
          </div>

          <div>

            <p className="text-[12px] font-semibold">
              Kloptic Admin
            </p>

            <p className="text-[10px] text-slate-500 mt-[3px]">
              Administrator
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}
