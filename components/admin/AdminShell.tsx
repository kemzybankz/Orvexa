"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Keep the login page separate.
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-[#080f1e] text-white">

      {/* MOBILE OVERLAY */}

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      {/* SHARED SIDEBAR */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[245px] border-r border-slate-800 transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >

        <AdminSidebar
          onClose={() => setSidebarOpen(false)}
        />

      </aside>

      {/* MAIN WORKSPACE */}

      <div className="min-w-0 lg:ml-[245px]">

        <AdminHeader
          onMenuClick={() => setSidebarOpen(true)}
        />

        <div className="min-h-[calc(100vh-66px)] min-w-0">

          {children}

        </div>

      </div>

    </div>
  );
}