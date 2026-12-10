import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { revalidatePath } from "next/cache";

import {
  Save,
  ExternalLink,
  FileText,
  Settings2,
  Image as ImageIcon,
  Search,
  ChevronDown,
  AlertCircle,
  Link2,
  ArrowLeft,
} from "lucide-react";

import { createClient } from "../../../../lib/supabase/server";
import RichTextEditor from "../../../../components/admin/RichTextEditor";
import CoverImageField from "../../../../components/admin/CoverImageField";
import { getCategories } from "../../../../lib/categories";

type Props = {
  searchParams: Promise<{
    id?: string;
    error?: string;
  }>;
};

// ADMIN AUTHENTICATION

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

export default async function EditArticle({
  searchParams,
}: Props) {
  const { id, error: saveError } = await searchParams;

  const supabase = await requireAdmin();

  if (!id) {
    redirect("/admin/articles");
  }

  // FETCH EXISTING ARTICLE

  const { data: article, error } = await supabase
    .from("articles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!article) {
    notFound();
  }

  // FETCH DYNAMIC CATEGORIES

  const categories = await getCategories(supabase, false);

  const availableCategories = categories.filter(
    (item) =>
      item.active || item.name === article.category
  );

  const currentCategoryExists = availableCategories.some(
    (item) => item.name === article.category
  );

  // UPDATE ARTICLE

  async function updateArticle(formData: FormData) {
    "use server";

    const supabase = await requireAdmin();

    const articleId = String(formData.get("id") || "");

    const title = String(
      formData.get("title") || ""
    ).trim();

    const content = String(
      formData.get("content") || ""
    ).trim();

    const slug = String(formData.get("slug") || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const category = String(
      formData.get("category") || ""
    );

    const status = String(
      formData.get("status") || ""
    );

    const excerpt = String(
      formData.get("excerpt") || ""
    ).trim();

    const coverImage = String(
      formData.get("cover_image") || ""
    ).trim();

    if (!articleId) {
      redirect("/admin/articles");
    }

    // RETRIEVE ORIGINAL ARTICLE

    const { data: existing, error: existingError } =
      await supabase
        .from("articles")
        .select("published_at, slug, category")
        .eq("id", articleId)
        .single();

    if (existingError || !existing) {
      throw new Error("Unable to retrieve article.");
    }

    // VALIDATE DYNAMIC CATEGORY

    const available = await getCategories(
      supabase,
      false
    );

    const validCategory =
      category === existing.category ||
      available.some(
        (item) =>
          item.name === category && item.active
      );

    // VALIDATE ARTICLE DETAILS

    if (
      !title ||
      !slug ||
      !content ||
      !category ||
      !validCategory ||
      !["draft", "published"].includes(status)
    ) {
      redirect(
        `/admin/articles/edit?id=${encodeURIComponent(
          articleId
        )}&error=${encodeURIComponent(
          "Please complete all required fields and select a valid category."
        )}`
      );
    }

    // VALIDATE COVER IMAGE URL

    if (
      coverImage &&
      !/^https?:\/\//i.test(coverImage)
    ) {
      redirect(
        `/admin/articles/edit?id=${encodeURIComponent(
          articleId
        )}&error=${encodeURIComponent(
          "Please provide a valid cover image URL."
        )}`
      );
    }

    // SAVE UPDATED ARTICLE

    const { error: updateError } = await supabase
      .from("articles")
      .update({
        title,
        slug,
        excerpt,
        content,
        category,
        status,

        author:
          String(formData.get("author") || "").trim() ||
          "Kloptic Editorial",

        cover_image: coverImage || null,

        featured: formData.get("featured") === "on",

        meta_title:
          String(
            formData.get("meta_title") || ""
          ).trim() || title,

        meta_description:
          String(
            formData.get("meta_description") || ""
          ).trim() || excerpt,

        updated_at: new Date().toISOString(),

        published_at:
          status === "published"
            ? existing.published_at ||
              new Date().toISOString()
            : null,
      })
      .eq("id", articleId);

    if (updateError) {
      redirect(
        `/admin/articles/edit?id=${encodeURIComponent(
          articleId
        )}&error=${encodeURIComponent(
          updateError.message
        )}`
      );
    }

    // REFRESH UPDATED PAGES

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/articles");
    revalidatePath("/admin/drafts");

    revalidatePath(`/articles/${existing.slug}`);
    revalidatePath(`/articles/${slug}`);

    redirect("/admin/articles");
  }

  // REUSABLE STYLES

  const inputStyle =
    "w-full bg-[#0b1322] border border-slate-700 rounded-lg px-[14px] py-[11px] text-[14px] text-white outline-none focus:border-[#d5ad65] transition placeholder:text-slate-600";

  const panelStyle =
    "bg-[#101a2c] border border-slate-800 rounded-xl";

  const labelStyle =
    "block text-[12px] font-medium text-slate-300 mb-[8px]";

  return (
    <main className="min-h-screen text-white">

      <div className="max-w-[1350px] mx-auto px-[16px] md:px-[30px] py-[28px]">

        <form action={updateArticle}>

          <input
            type="hidden"
            name="id"
            value={article.id}
          />

          {/* PAGE HEADER */}

          <div className="flex flex-wrap items-center justify-between gap-[20px] mb-[28px]">

            <div>

              <Link
                href="/admin/articles"
                className="inline-flex items-center gap-[8px] text-[12px] text-[#d5ad65] mb-[12px]"
              >
                <ArrowLeft size={15} />
                All articles
              </Link>

              <h1 className="text-[28px] md:text-[32px] font-bold tracking-tight">
                Edit article
              </h1>

              <p className="text-[13px] text-slate-400 mt-[6px]">
                Update your story and publishing preferences.
              </p>

            </div>

            {/* TOP ACTION BUTTONS */}

            <div className="flex flex-wrap items-center gap-[10px]">

              {article.status === "published" && (

                <Link
                  href={`/articles/${article.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-[8px] border border-slate-700 rounded-lg px-[16px] py-[11px] text-[13px] text-slate-300 hover:border-[#d5ad65]"
                >
                  <ExternalLink size={16} />
                  View article
                </Link>

              )}

              <button
                type="submit"
                className="flex items-center gap-[8px] bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] rounded-lg px-[18px] py-[11px] text-[13px] font-bold transition"
              >
                <Save size={16} />
                Save changes
              </button>

            </div>

          </div>

          {/* ERROR MESSAGE */}

          {saveError && (

            <div
              role="alert"
              className="flex items-center gap-[12px] bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-[16px] mb-[24px] text-[13px]"
            >
              <AlertCircle size={19} />
              {saveError}
            </div>

          )}

          {/* ARTICLE CONTENT */}

          <section className={`${panelStyle} overflow-hidden mb-[24px]`}>

            <div className="flex items-center justify-between border-b border-slate-800 px-[20px] py-[16px]">

              <div className="flex items-center gap-[10px]">

                <FileText
                  size={18}
                  className="text-[#d5ad65]"
                />

                <h2 className="text-[14px] font-semibold">
                  Article content
                </h2>

              </div>

              <span
                className={`text-[10px] tracking-wider px-[10px] py-[5px] rounded-full ${
                  article.status === "published"
                    ? "bg-green-500/10 text-green-400"
                    : "bg-yellow-500/10 text-yellow-400"
                }`}
              >
                {article.status.toUpperCase()}
              </span>

            </div>

            <div className="p-[18px] md:p-[26px] flex flex-col gap-[22px]">

              {/* ARTICLE HEADLINE */}

              <div>

                <label
                  htmlFor="title"
                  className={labelStyle}
                >
                  Article headline
                </label>

                <input
                  id="title"
                  name="title"
                  defaultValue={article.title}
                  required
                  className="w-full bg-transparent border-b border-slate-700 focus:border-[#d5ad65] outline-none text-[24px] md:text-[34px] font-bold tracking-tight py-[14px]"
                />

              </div>

              {/* PERMALINK */}

              <div>

                <label
                  htmlFor="slug"
                  className={labelStyle}
                >
                  Permalink
                </label>

                <div className="flex items-center gap-[10px] bg-[#0b1322] border border-slate-800 rounded-lg px-[14px]">

                  <Link2
                    size={16}
                    className="text-[#d5ad65] shrink-0"
                  />

                  <span className="text-[12px] text-slate-500 shrink-0">
                    /articles/
                  </span>

                  <input
                    id="slug"
                    name="slug"
                    defaultValue={article.slug}
                    required
                    className="min-w-0 w-full bg-transparent outline-none py-[12px] text-[13px] text-slate-300"
                  />

                </div>

                <p className="text-[11px] text-slate-500 mt-[8px]">
                  Changing the permalink changes the public article URL.
                </p>

              </div>

              {/* SHORT DESCRIPTION */}

              <div>

                <label
                  htmlFor="excerpt"
                  className={labelStyle}
                >
                  Short description
                </label>

                <textarea
                  id="excerpt"
                  name="excerpt"
                  defaultValue={article.excerpt || ""}
                  rows={3}
                  className={`${inputStyle} resize-y`}
                />

              </div>

              {/* RICH TEXT EDITOR */}

              <div className="min-w-0">

                <label className={labelStyle}>
                  Article body
                </label>

                <RichTextEditor
                  name="content"
                  content={article.content}
                />

              </div>

            </div>

          </section>

          {/* SETTINGS AND COVER IMAGE */}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-[24px] mb-[24px]">

            {/* PUBLISHING SETTINGS */}

            <section className={panelStyle}>

              <div className="flex items-center gap-[10px] border-b border-slate-800 px-[20px] py-[16px]">

                <Settings2
                  size={18}
                  className="text-[#d5ad65]"
                />

                <h2 className="text-[14px] font-semibold">
                  Publishing settings
                </h2>

              </div>

              <div className="p-[20px] flex flex-col gap-[20px]">

                {/* PUBLICATION STATUS */}

                <div>

                  <label
                    htmlFor="status"
                    className={labelStyle}
                  >
                    Publication status
                  </label>

                  <select
                    id="status"
                    name="status"
                    defaultValue={article.status}
                    className={inputStyle}
                  >

                    <option value="draft">
                      Draft
                    </option>

                    <option value="published">
                      Published
                    </option>

                  </select>

                </div>

                {/* DYNAMIC CATEGORY DROPDOWN */}

                <div>

                  <label
                    htmlFor="category"
                    className={labelStyle}
                  >
                    Category
                  </label>

                  <select
                    id="category"
                    name="category"
                    defaultValue={article.category}
                    className={inputStyle}
                    required
                  >

                    {!currentCategoryExists && (

                      <option value={article.category}>
                        {article.category} (Existing category)
                      </option>

                    )}

                    {availableCategories.map((item) => (

                      <option
                        key={item.id}
                        value={item.name}
                      >
                        {item.name}
                        {!item.active ? " (Inactive)" : ""}
                      </option>

                    ))}

                  </select>

                  <p className="text-[11px] text-slate-500 mt-[8px]">
                    {categories.filter((item) => item.active).length} active categories available.
                  </p>

                  {categories.some(
                    (item) =>
                      item.name === article.category &&
                      !item.active
                  ) && (

                    <p className="text-[12px] text-yellow-400 mt-[8px]">
                      This article belongs to an inactive category.
                      You can retain it or select an active category.
                    </p>

                  )}

                  {!currentCategoryExists && (

                    <p className="text-[12px] text-yellow-400 mt-[8px]">
                      The original category is not registered.
                      You can retain it or select an active category.
                    </p>

                  )}

                </div>

                {/* AUTHOR */}

                <div>

                  <label
                    htmlFor="author"
                    className={labelStyle}
                  >
                    Author
                  </label>

                  <input
                    id="author"
                    name="author"
                    defaultValue={
                      article.author ||
                      "Kloptic Editorial"
                    }
                    className={inputStyle}
                  />

                </div>

                {/* FEATURED ARTICLE */}

                <label className="flex items-center justify-between gap-[16px] bg-[#0b1322] border border-slate-800 rounded-lg p-[16px] cursor-pointer">

                  <div>

                    <p className="text-[13px] font-medium">
                      Featured article
                    </p>

                    <p className="text-[11px] text-slate-500 mt-[5px]">
                      Display this story in the featured section.
                    </p>

                  </div>

                  <div className="relative shrink-0">

                    <input
                      type="checkbox"
                      name="featured"
                      defaultChecked={article.featured}
                      className="peer sr-only"
                    />

                    <div className="w-[42px] h-[24px] rounded-full bg-slate-700 peer-checked:bg-[#d5ad65] peer-focus-visible:ring-2 peer-focus-visible:ring-[#d5ad65] transition-colors" />

                    <span className="absolute top-[3px] left-[3px] w-[18px] h-[18px] rounded-full bg-white peer-checked:translate-x-[18px] transition-transform" />

                  </div>

                </label>

              </div>

            </section>

            {/* COVER IMAGE */}

            <section className={`${panelStyle} min-w-0`}>

              <div className="flex items-center gap-[10px] border-b border-slate-800 px-[20px] py-[16px]">

                <ImageIcon
                  size={18}
                  className="text-[#d5ad65]"
                />

                <h2 className="text-[14px] font-semibold">
                  Cover image
                </h2>

              </div>

              <div className="p-[20px]">

                <p className="text-[12px] text-slate-500 mb-[18px]">
                  Keep your existing cover image or upload a replacement.
                </p>

                <CoverImageField
                  initialValue={article.cover_image || ""}
                />

              </div>

            </section>

          </div>

          {/* COLLAPSIBLE SEO SETTINGS */}

          <details className={`${panelStyle} group overflow-hidden mb-[24px]`}>

            <summary className="flex items-center justify-between gap-[16px] px-[20px] py-[20px] cursor-pointer list-none hover:bg-[#192438] transition [&::-webkit-details-marker]:hidden">

              <div className="flex items-center gap-[12px]">

                <div className="w-[38px] h-[38px] rounded-lg bg-[#d5ad65]/10 flex items-center justify-center shrink-0">

                  <Search
                    size={19}
                    className="text-[#d5ad65]"
                  />

                </div>

                <div>

                  <h2 className="text-[14px] font-semibold">
                    Search engine optimisation
                  </h2>

                  <p className="text-[11px] text-slate-500 mt-[5px]">
                    Manage your article search appearance.
                  </p>

                </div>

              </div>

              <ChevronDown
                size={18}
                className="text-slate-400 group-open:rotate-180 transition-transform"
              />

            </summary>

            <div className="border-t border-slate-800 p-[20px] flex flex-col gap-[20px]">

              {/* META TITLE */}

              <div>

                <label
                  htmlFor="meta-title"
                  className={labelStyle}
                >
                  Meta title
                </label>

                <input
                  id="meta-title"
                  name="meta_title"
                  defaultValue={article.meta_title || ""}
                  placeholder="Search engine headline"
                  className={inputStyle}
                />

              </div>

              {/* META DESCRIPTION */}

              <div>

                <label
                  htmlFor="meta-description"
                  className={labelStyle}
                >
                  Meta description
                </label>

                <textarea
                  id="meta-description"
                  name="meta_description"
                  defaultValue={
                    article.meta_description || ""
                  }
                  rows={3}
                  className={inputStyle}
                />

              </div>

              {/* SEARCH RESULT PREVIEW */}

              <div>

                <p className="text-[11px] text-slate-500 uppercase tracking-widest mb-[12px]">
                  Saved search result preview
                </p>

                <div className="bg-white rounded-lg p-[20px]">

                  <p className="text-[12px] text-slate-500 break-all">
                    Kloptic / articles / {article.slug}
                  </p>

                  <h3 className="text-[#1a0dab] text-[18px] font-medium mt-[8px] break-words">
                    {article.meta_title || article.title}
                  </h3>

                  <p className="text-[13px] text-slate-600 leading-relaxed mt-[8px]">
                    {article.meta_description ||
                      article.excerpt ||
                      "Your article description."}
                  </p>

                </div>

              </div>

            </div>

          </details>

          {/* BOTTOM ACTIONS */}

          <div className="flex flex-wrap items-center justify-between gap-[16px] border-t border-slate-800 pt-[24px]">

            <p className="text-[12px] text-slate-500">
              Last updated:{" "}
              {new Date(
                article.updated_at || article.created_at
              ).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>

            <div className="flex items-center gap-[12px]">

              <Link
                href="/admin/articles"
                className="border border-slate-700 text-slate-400 rounded-lg px-[18px] py-[11px] text-[13px]"
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="flex items-center gap-[8px] bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] font-bold rounded-lg px-[18px] py-[11px] text-[13px]"
              >
                <Save size={16} />
                Save changes
              </button>

            </div>

          </div>

        </form>

        {/* WORKSPACE FOOTER */}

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