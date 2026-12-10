import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  SquarePen,
  FolderOpen,
  Image,
  ChartNoAxesCombined,
  Settings,
  ExternalLink,
  FilePen,
} from "lucide-react";

import LogoutButton from "./LogoutButton";

const menuItems = [
  { name: "Overview", icon: LayoutDashboard, href: "/admin" },
  { name: "All articles", icon: FileText },
  { name: "Write article", icon: SquarePen },
  { name: "Drafts", icon: FilePen },
  { name: "Categories", icon: FolderOpen },
  { name: "Media library", icon: Image },
  { name: "Analytics", icon: ChartNoAxesCombined },
  { name: "Settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="w-full md:w-64 md:min-h-screen bg-[#101a2c] border-r border-slate-800 flex flex-col p-5">

      <div className="mb-10">
        <Link
          href="/admin"
          className="text-3xl font-bold tracking-widest text-[#d5ad65]"
        >
          KLOPTIC.
        </Link>

        <p className="text-xs text-slate-500 mt-2">
          EDITORIAL MANAGEMENT
        </p>
      </div>

      <p className="text-xs tracking-widest text-slate-500 mb-4">
        WORKSPACE
      </p>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return item.href ? (
            <Link
              key={item.name}
              href={item.href}
              className="flex items-center gap-3 p-3 rounded-lg bg-[#d5ad65]/10 text-[#d5ad65]"
            >
              <Icon size={19} />
              {item.name}
            </Link>
          ) : (
            <div
              key={item.name}
              className="flex items-center gap-3 p-3 rounded-lg text-slate-500"
              title="Coming soon"
            >
              <Icon size={19} />
              {item.name}
            </div>
          );
        })}
      </nav>

      <div className="mt-auto pt-10 space-y-2">

        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 p-3 rounded-lg text-slate-400 hover:bg-slate-800"
        >
          <ExternalLink size={19} />
          View website
        </Link>

        <LogoutButton />

      </div>

    </aside>
  );
}