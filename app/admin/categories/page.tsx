import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import {
  FolderOpen,
  Plus,
  Layers3,
  CircleCheck,
  EyeOff,
  AlertCircle,
  Save,
} from "lucide-react";

import { createClient } from "../../../lib/supabase/server";

async function requireAdmin() {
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

  return supabase;
}

type Props = {
  searchParams: Promise<{
    error?: string;
    success?: string;
  }>;
};

export default async function CategoriesPage({
  searchParams,
}: Props) {
  const params = await searchParams;
  const supabase = await requireAdmin();

  const { data: categories, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  const items = categories || [];

  const activeCount = items.filter(
    (item) => item.active
  ).length;

  const inactiveCount = items.filter(
    (item) => !item.active
  ).length;

  // CREATE CATEGORY

  async function createCategory(formData: FormData) {
    "use server";

    const supabase = await requireAdmin();

    const name = String(
      formData.get("name") || ""
    ).trim();

    const description = String(
      formData.get("description") || ""
    ).trim();

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const sortOrder = Number(
      formData.get("sort_order") || 0
    );

    if (
      !name ||
      !slug ||
      !Number.isInteger(sortOrder) ||
      sortOrder < 0
    ) {
      redirect(
        "/admin/categories?error=Please enter valid category details"
      );
    }

    const { error } = await supabase
      .from("categories")
      .insert({
        name,
        slug,
        description,
        sort_order: sortOrder,
        active: true,
      });

    if (error) {
      redirect(
        `/admin/categories?error=${encodeURIComponent(
          error.message
        )}`
      );
    }

    revalidatePath("/admin/categories");
    revalidatePath("/");

    redirect(
      "/admin/categories?success=Category created successfully"
    );
  }

  // UPDATE CATEGORY

  async function updateCategory(formData: FormData) {
    "use server";

    const supabase = await requireAdmin();

    const id = String(formData.get("id") || "");

    const description = String(
      formData.get("description") || ""
    ).trim();

    const sortOrder = Number(
      formData.get("sort_order") || 0
    );

    if (
      !id ||
      !Number.isInteger(sortOrder) ||
      sortOrder < 0
    ) {
      redirect(
        "/admin/categories?error=Invalid category information"
      );
    }

    const { error } = await supabase
      .from("categories")
      .update({
        description,
        sort_order: sortOrder,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      redirect(
        `/admin/categories?error=${encodeURIComponent(
          error.message
        )}`
      );
    }

    revalidatePath("/admin/categories");
    revalidatePath("/");

    redirect(
      "/admin/categories?success=Category updated successfully"
    );
  }

  // ACTIVATE OR DEACTIVATE CATEGORY

  async function toggleCategory(formData: FormData) {
    "use server";

    const supabase = await requireAdmin();

    const id = String(formData.get("id") || "");

    const active = formData.get("active") === "true";

    if (!id) {
      redirect(
        "/admin/categories?error=Invalid category ID"
      );
    }

    const { error } = await supabase
      .from("categories")
      .update({
        active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      redirect(
        `/admin/categories?error=${encodeURIComponent(
          error.message
        )}`
      );
    }

    revalidatePath("/admin/categories");
    revalidatePath("/");

    redirect(
      `/admin/categories?success=${encodeURIComponent(
        active
          ? "Category activated"
          : "Category deactivated"
      )}`
    );
  }

  const stats = [
    {
      label: "Total categories",
      value: items.length,
      icon: Layers3,
      color: "text-[#d5ad65]",
      background: "bg-[#d5ad65]/10",
    },
    {
      label: "Active categories",
      value: activeCount,
      icon: CircleCheck,
      color: "text-green-400",
      background: "bg-green-500/10",
    },
    {
      label: "Inactive categories",
      value: inactiveCount,
      icon: EyeOff,
      color: "text-slate-400",
      background: "bg-slate-700/30",
    },
  ];

  const inputStyle =
    "w-full bg-[#0b1322] border border-slate-700 rounded-lg px-[14px] py-[12px] text-[13px] text-white outline-none focus:border-[#d5ad65]";

  const labelStyle =
    "block text-[12px] text-slate-300 font-medium mb-[8px]";

  return (
    <main className="min-h-screen text-white">

      <div className="max-w-[1450px] mx-auto px-[16px] md:px-[30px] py-[28px]">

        {/* PAGE HEADER */}

        <header className="mb-[28px]">

          <p className="text-[10px] uppercase tracking-[2px] text-[#d5ad65] font-semibold mb-[10px]">
            Editorial workspace
          </p>

          <h1 className="text-[28px] md:text-[34px] font-bold tracking-tight">
            Categories
          </h1>

          <p className="text-[13px] text-slate-400 mt-[8px]">
            Organise your publication into meaningful topics.
          </p>

        </header>

        {/* SUCCESS MESSAGE */}

        {params.success && (

          <div className="flex items-center gap-[10px] bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg p-[16px] text-[13px] mb-[24px]">

            <CircleCheck size={18} />

            {params.success}

          </div>

        )}

        {/* ERROR MESSAGE */}

        {(error || params.error) && (

          <div
            role="alert"
            className="flex items-center gap-[10px] bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-[16px] text-[13px] mb-[24px]"
          >

            <AlertCircle size={18} />

            {params.error ||
              "Unable to retrieve categories."}

          </div>

        )}

        {/* STATISTICS */}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-[18px] mb-[26px]">

          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="bg-[#101a2c] border border-slate-800 rounded-xl p-[20px]"
              >

                <div className="flex items-center justify-between gap-[12px]">

                  <p className="text-[13px] text-slate-400">
                    {item.label}
                  </p>

                  <div className={`w-[40px] h-[40px] rounded-lg flex items-center justify-center ${item.background}`}>

                    <Icon
                      size={20}
                      className={item.color}
                    />

                  </div>

                </div>

                <h2 className={`text-[32px] font-bold mt-[14px] ${item.color}`}>
                  {error ? "-" : item.value}
                </h2>

              </div>
            );
          })}

        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr] gap-[24px] items-start">

          {/* CREATE CATEGORY */}

          <section className="bg-[#101a2c] border border-slate-800 rounded-xl overflow-hidden">

            <div className="flex items-center gap-[10px] px-[20px] py-[18px] border-b border-slate-800">

              <Plus
                size={19}
                className="text-[#d5ad65]"
              />

              <h2 className="text-[15px] font-semibold">
                New category
              </h2>

            </div>

            <form
              action={createCategory}
              className="p-[20px] flex flex-col gap-[20px]"
            >

              <div>

                <label htmlFor="category-name" className={labelStyle}>
                  Category name
                </label>

                <input
                  id="category-name"
                  name="name"
                  placeholder="e.g. Personal Finance"
                  className={inputStyle}
                  maxLength={80}
                  required
                />

              </div>

              <div>

                <label htmlFor="category-description" className={labelStyle}>
                  Description
                </label>

                <textarea
                  id="category-description"
                  name="description"
                  rows={4}
                  placeholder="Describe this category..."
                  className={inputStyle}
                />

              </div>

              <div>

                <label htmlFor="category-order" className={labelStyle}>
                  Display order
                </label>

                <input
                  id="category-order"
                  type="number"
                  name="sort_order"
                  min={0}
                  max={9999}
                  defaultValue={7}
                  className={inputStyle}
                  required
                />

                <p className="text-[11px] text-slate-500 mt-[8px]">
                  Lower numbers appear first.
                </p>

              </div>

              <button
                type="submit"
                className="flex items-center justify-center gap-[8px] bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] rounded-lg py-[12px] text-[13px] font-bold transition"
              >

                <Plus size={17} />

                Create category

              </button>

            </form>

          </section>

          {/* EXISTING CATEGORIES */}

          <section className="bg-[#101a2c] border border-slate-800 rounded-xl overflow-hidden min-w-0">

            <div className="flex items-center justify-between gap-[12px] px-[20px] py-[18px] border-b border-slate-800">

              <div className="flex items-center gap-[10px]">

                <FolderOpen
                  size={19}
                  className="text-[#d5ad65]"
                />

                <h2 className="text-[15px] font-semibold">
                  All categories
                </h2>

              </div>

              <span className="text-[11px] text-slate-500">
                {error ? "-" : items.length} categories
              </span>

            </div>

            {!error && items.length === 0 && (

              <div className="text-center py-[60px] px-[20px]">

                <FolderOpen
                  size={40}
                  className="mx-auto text-slate-600 mb-[18px]"
                />

                <h3 className="text-lg font-semibold">
                  No categories yet
                </h3>

              </div>

            )}

            <div className="divide-y divide-slate-800">

              {items.map((category) => (

                <div
                  key={category.id}
                  className="p-[20px]"
                >

                  <div className="flex flex-wrap items-center justify-between gap-[12px] mb-[18px]">

                    <div className="flex items-center gap-[12px]">

                      <div className="w-[42px] h-[42px] rounded-lg bg-[#d5ad65]/10 flex items-center justify-center shrink-0">

                        <FolderOpen
                          size={20}
                          className="text-[#d5ad65]"
                        />

                      </div>

                      <div>

                        <h3 className="text-[14px] font-semibold">
                          {category.name}
                        </h3>

                        <p className="text-[11px] text-slate-500 mt-[4px]">
                          {category.slug}
                        </p>

                      </div>

                    </div>

                    <span className={`rounded-full px-[10px] py-[5px] text-[10px] ${
                      category.active
                        ? "bg-green-500/10 text-green-400"
                        : "bg-slate-700/30 text-slate-400"
                    }`}>

                      {category.active
                        ? "Active"
                        : "Inactive"}

                    </span>

                  </div>

                  <form
                    action={updateCategory}
                    className="flex flex-col gap-[14px]"
                  >

                    <input
                      type="hidden"
                      name="id"
                      value={category.id}
                    />

                    <textarea
                      name="description"
                      aria-label={`${category.name} description`}
                      defaultValue={category.description || ""}
                      rows={2}
                      className={inputStyle}
                    />

                    <div className="flex flex-wrap items-end gap-[12px]">

                      <div className="w-[100px]">

                        <label className={labelStyle}>
                          Order
                        </label>

                        <input
                          type="number"
                          name="sort_order"
                          defaultValue={category.sort_order}
                          min={0}
                          max={9999}
                          className={inputStyle}
                        />

                      </div>

                      <button
                        type="submit"
                        className="inline-flex items-center gap-[7px] border border-[#d5ad65]/30 text-[#d5ad65] rounded-lg px-[14px] py-[12px] text-[12px] hover:bg-[#d5ad65]/10"
                      >

                        <Save size={15} />

                        Save

                      </button>

                    </div>

                  </form>

                  <div className="flex flex-wrap items-center gap-[12px] mt-[16px]">

                    <form action={toggleCategory}>

                      <input
                        type="hidden"
                        name="id"
                        value={category.id}
                      />

                      <input
                        type="hidden"
                        name="active"
                        value={String(!category.active)}
                      />

                      <button
                        type="submit"
                        className="border border-slate-700 rounded-lg px-[14px] py-[9px] text-[12px] text-slate-400 hover:text-white"
                      >

                        {category.active
                          ? "Deactivate"
                          : "Activate"}

                      </button>

                    </form>

                    <Link
                      href={`/admin/articles?category=${encodeURIComponent(category.name)}`}
                      className="text-[12px] text-[#d5ad65] hover:underline"
                    >

                      View articles

                    </Link>

                  </div>

                </div>

              ))}

            </div>

          </section>

        </div>

        <footer className="flex flex-wrap justify-between gap-[12px] py-[30px] text-[11px] text-slate-500">

          <span>Kloptic Editorial Workspace</span>

          <span>Know more. See further.</span>

        </footer>

      </div>

    </main>
  );
}
