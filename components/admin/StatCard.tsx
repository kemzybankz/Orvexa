import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  title: string;
  value: number;
  icon: LucideIcon;
};

export default function StatCard({
  title,
  value,
  icon: Icon,
}: StatCardProps) {
  return (
    <div className="bg-[#101a2c] border border-slate-800 rounded-xl p-6 hover:border-[#d5ad65]/40 transition">

      <div className="flex items-center justify-between">

        <p className="text-slate-400 text-sm">
          {title}
        </p>

        <div className="bg-[#d5ad65]/10 p-3 rounded-lg">
          <Icon size={21} className="text-[#d5ad65]" />
        </div>

      </div>

      <h2 className="text-3xl font-bold text-white mt-4">
        {value.toLocaleString()}
      </h2>

    </div>
  );
}