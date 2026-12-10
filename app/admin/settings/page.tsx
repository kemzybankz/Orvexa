import { redirect } from "next/navigation";
import { AlertCircle } from "lucide-react";

import { createClient } from "../../../lib/supabase/server";

import {
  getSiteSettings,
  type SiteSettings,
} from "../../../lib/settings";

import SettingsForm from "../../../components/admin/SettingsForm";

export default async function SettingsPage() {
  const supabase = await createClient();

  // ADMIN AUTHENTICATION

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (
    !user ||
    user.id !== process.env.NEXT_PUBLIC_ADMIN_UID
  ) {
    redirect("/admin/login");
  }

  // FETCH WEBSITE SETTINGS

  let settings: SiteSettings;

  try {
    settings = await getSiteSettings(supabase);

  } catch (error) {
    return (
      <main className="min-h-screen text-white">

        <div className="max-w-[1350px] mx-auto px-[16px] md:px-[30px] py-[28px]">

          <h1 className="text-[30px] font-bold mb-[24px]">
            Website settings
          </h1>

          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-[24px]">

            <div className="flex items-center gap-[12px] text-red-400">

              <AlertCircle size={22} />

              <h2 className="font-semibold">
                Unable to retrieve website settings
              </h2>

            </div>

            <p className="text-[13px] text-slate-300 mt-[16px]">

              {error instanceof Error
                ? error.message
                : "Unknown settings error."}

            </p>

            <a
              href="/admin/settings"
              className="inline-block mt-[20px] text-[#d5ad65] text-[13px]"
            >
              Try again
            </a>

          </div>

        </div>

      </main>
    );
  }

  return (
    <main className="min-h-screen text-white">

      <div className="max-w-[1350px] mx-auto px-[16px] md:px-[30px] py-[28px]">

        <SettingsForm initialSettings={settings} />

        <footer className="flex flex-wrap items-center justify-between gap-[12px] py-[30px] text-[11px] text-slate-500">

          <span>
            Kloptic Editorial Workspace
          </span>

          <span>
            Know more. See further.
          </span>

        </footer>

      </div>

    </main>
  );
}