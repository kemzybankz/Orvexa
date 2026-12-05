"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "../../lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleLogout() {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
      return;
    }

    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div>
      <button
        onClick={handleLogout}
        className="flex items-center gap-3 text-red-400 hover:bg-red-500/10 w-full p-3 rounded-lg transition"
      >
        <LogOut size={19} />
        Sign out
      </button>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}