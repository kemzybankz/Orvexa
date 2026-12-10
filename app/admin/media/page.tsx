import { redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";
import MediaLibrary from "../../../components/admin/MediaLibrary";

export default async function MediaPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (
    !user ||
    user.id !== process.env.NEXT_PUBLIC_ADMIN_UID
  ) {
    redirect("/admin/login");
  }

  return (
    <main className="min-h-screen text-white">

      <div className="max-w-[1450px] mx-auto px-[16px] md:px-[30px] py-[28px]">

        <MediaLibrary />

        <footer className="flex flex-wrap justify-between gap-[12px] py-[30px] text-[11px] text-slate-500">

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