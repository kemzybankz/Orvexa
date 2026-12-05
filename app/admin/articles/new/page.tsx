"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import {
  Save,
  Send,
  Link2,
  FileText,
  Settings2,
  Image as ImageIcon,
  Search,
  ChevronDown,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { createClient } from "../../../../lib/supabase/client";
import RichTextEditor from "../../../../components/admin/RichTextEditor";
import CoverImageField from "../../../../components/admin/CoverImageField";

import {
  getCategories,
  type Category,
} from "../../../../lib/categories";

import {
  getSiteSettings,
  defaultSettings,
} from "../../../../lib/settings";

export default function NewArticle() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");

  // DYNAMIC CATEGORIES

  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  // DYNAMIC WEBSITE SETTINGS

  const [siteName, setSiteName] = useState(
    defaultSettings.site_name
  );

  const [tagline, setTagline] = useState(
    defaultSettings.tagline
  );

  const [defaultAuthor, setDefaultAuthor] = useState(
    defaultSettings.default_author
  );

  const [settingsLoading, setSettingsLoading] =
    useState(true);

  const [settingsError, setSettingsError] =
    useState("");

  // ARTICLE SETTINGS

  const [author, setAuthor] = useState(
    defaultSettings.default_author
  );

  const [coverImage, setCoverImage] = useState("");
  const [featured, setFeatured] = useState(false);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");

  const [loading, setLoading] = useState<
    "draft" | "published" | null
  >(null);

  const [error, setError] = useState("");
  const [seoOpen, setSeoOpen] = useState(false);

  // LOAD ACTIVE CATEGORIES FROM SUPABASE

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const supabase = createClient();

        const items = await getCategories(supabase);

        if (cancelled) return;

        setCategories(items);

        setCategory((previous) =>
          items.some((item) => item.name === previous)
            ? previous
            : items[0]?.name || ""
        );

      } catch {
        if (!cancelled) {
          setCategoryError("Unable to load categories.");
        }

      } finally {
        if (!cancelled) {
          setCategoriesLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  // LOAD WEBSITE SETTINGS FROM SUPABASE

  useEffect(() => {
    let cancelled = false;

    async function loadSettings() {
      try {
        const supabase = createClient();

        const settings = await getSiteSettings(supabase);

        if (cancelled) return;

        const configuredAuthor =
          settings.default_author.trim() ||
          defaultSettings.default_author;

        setSiteName(
          settings.site_name ||
          defaultSettings.site_name
        );

        setTagline(
          settings.tagline ||
          defaultSettings.tagline
        );

        setDefaultAuthor(configuredAuthor);

        setAuthor(configuredAuthor);

      } catch (error) {
        console.error(
          "Unable to retrieve website settings:",
          error
        );

        if (!cancelled) {
          setSettingsError(
            "Website settings are unavailable. Default values will be used."
          );
        }

      } finally {
        if (!cancelled) {
          setSettingsLoading(false);
        }
      }
    }

    loadSettings();

    return () => {
      cancelled = true;
    };
  }, []);

  // GENERATE ARTICLE SLUG

  function generateSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  // SAVE OR PUBLISH ARTICLE

  async function saveArticle(
    status: "draft" | "published"
  ) {
    if (loading || settingsLoading) return;

    setError("");

    // VALIDATE CATEGORY

    if (
      categoriesLoading ||
      !categories.some(
        (item) => item.name === category
      )
    ) {
      setError("Please select an active category.");

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    // VALIDATE ARTICLE

    const finalSlug = generateSlug(slug);

    if (!title.trim() || !finalSlug || !content.trim()) {
      setError(
        "Please enter an article title, URL slug and article content."
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    setLoading(status);

    try {
      const supabase = createClient();

      // VERIFY ADMINISTRATOR

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (
        !user ||
        user.id !== process.env.NEXT_PUBLIC_ADMIN_UID
      ) {
        router.replace("/admin/login");
        return;
      }

      // CONFIRM CATEGORY IS STILL ACTIVE

      const activeCategories =
        await getCategories(supabase);

      if (
        !activeCategories.some(
          (item) => item.name === category
        )
      ) {
        setCategories(activeCategories);
        setCategory("");

        throw new Error(
          "This category is no longer active. Please select another category."
        );
      }

      // INSERT ARTICLE INTO SUPABASE

      const { error: saveError } = await supabase
        .from("articles")
        .insert({
          title: title.trim(),

          slug: finalSlug,

          excerpt: excerpt.trim(),

          content,

          category,

          author:
            author.trim() ||
            defaultAuthor ||
            defaultSettings.default_author,

          cover_image: coverImage.trim() || null,

          featured,

          meta_title:
            metaTitle.trim() || title.trim(),

          meta_description:
            metaDescription.trim() || excerpt.trim(),

          status,

          published_at:
            status === "published"
              ? new Date().toISOString()
              : null,
        });

      if (saveError) {
        throw new Error(saveError.message);
      }

      router.push("/admin/articles");
      router.refresh();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save article."
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

    } finally {
      setLoading(null);
    }
  }

  // REUSABLE STYLES

  const inputStyle =
    "w-full bg-[#0b1322] border border-slate-700 rounded-lg px-[14px] py-[11px] text-[14px] text-white outline-none focus:border-[#d5ad65] transition placeholder:text-slate-600";

  const panelStyle =
    "bg-[#101a2c] border border-slate-800 rounded-xl";

  const labelStyle =
    "block text-[12px] font-medium text-slate-300 mb-[8px]";

  const publishingDisabled =
    loading !== null ||
    categoriesLoading ||
    settingsLoading ||
    !category;

  return (
    <main className="min-h-screen text-white">

      <div className="max-w-[1350px] mx-auto px-[16px] md:px-[30px] py-[28px]">

        {/* PAGE HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-[20px] mb-[28px]">

          <div>

            <div className="flex items-center gap-[8px] mb-[8px]">

              <span className="w-[7px] h-[7px] rounded-full bg-[#d5ad65]" />

              <span className="text-[10px] text-[#d5ad65] tracking-[2px] font-semibold uppercase">
                Editorial workspace
              </span>

            </div>

            <h1 className="text-[28px] md:text-[32px] font-bold tracking-tight">
              Create article
            </h1>

            <p className="text-[13px] text-slate-400 mt-[6px]">
              Write something worth reading.
            </p>

          </div>

          {/* TOP PUBLISHING BUTTONS */}

          <div className="flex flex-wrap items-center gap-[10px]">

            {/* SAVE DRAFT */}

            <button
              type="button"
              disabled={publishingDisabled}
              onClick={() => saveArticle("draft")}
              className="flex items-center justify-center gap-[8px] border border-slate-700 hover:border-[#d5ad65] rounded-lg px-[16px] py-[11px] text-[13px] text-slate-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >

              {loading === "draft" ? (

                <LoaderCircle
                  size={16}
                  className="animate-spin"
                />

              ) : (

                <Save size={16} />

              )}

              {loading === "draft"
                ? "Saving..."
                : "Save draft"}

            </button>

            {/* PUBLISH ARTICLE */}

            <button
              type="button"
              disabled={publishingDisabled}
              onClick={() => saveArticle("published")}
              className="flex items-center justify-center gap-[8px] bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] rounded-lg px-[18px] py-[11px] text-[13px] font-bold transition disabled:opacity-50 disabled:cursor-not-allowed"
            >

              {loading === "published" ? (

                <LoaderCircle
                  size={16}
                  className="animate-spin"
                />

              ) : (

                <Send size={16} />

              )}

              {loading === "published"
                ? "Publishing..."
                : "Publish article"}

            </button>

          </div>

        </div>

        {/* ERROR MESSAGE */}

        {error && (

          <div
            role="alert"
            className="flex items-center gap-[12px] bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-[16px] mb-[24px] text-[13px]"
          >

            <AlertCircle
              size={19}
              className="shrink-0"
            />

            {error}

          </div>

        )}

        {/* MAIN WRITING WORKSPACE */}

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

            <span className="text-[10px] tracking-wider text-yellow-400 bg-yellow-500/10 px-[10px] py-[5px] rounded-full">
              UNSAVED
            </span>

          </div>

          <div className="p-[18px] md:p-[26px] flex flex-col gap-[22px]">

            {/* ARTICLE HEADLINE */}

            <div>

              <label
                htmlFor="article-title"
                className={labelStyle}
              >
                Article headline
              </label>

              <input
                id="article-title"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setSlug(generateSlug(event.target.value));
                }}
                placeholder="Enter your article headline..."
                className="w-full bg-transparent border-b border-slate-700 focus:border-[#d5ad65] outline-none text-[24px] md:text-[34px] font-bold tracking-tight py-[14px] placeholder:text-slate-600 transition"
              />

            </div>

            {/* PERMALINK */}

            <div>

              <label
                htmlFor="article-slug"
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
                  id="article-slug"
                  value={slug}
                  onChange={(event) =>
                    setSlug(event.target.value)
                  }
                  placeholder="your-article-headline"
                  className="min-w-0 w-full bg-transparent outline-none py-[12px] text-[13px] text-slate-300"
                />

              </div>

            </div>

            {/* SHORT DESCRIPTION */}

            <div>

              <div className="flex items-center justify-between mb-[8px]">

                <label
                  htmlFor="article-excerpt"
                  className="text-[12px] font-medium text-slate-300"
                >
                  Short description
                </label>

                <span className="text-[11px] text-slate-500">

                  {excerpt.length} characters

                </span>

              </div>

              <textarea
                id="article-excerpt"
                value={excerpt}
                onChange={(event) =>
                  setExcerpt(event.target.value)
                }
                rows={3}
                placeholder="Write a compelling summary of your article..."
                className={`${inputStyle} resize-y`}
              />

              <p className="text-[11px] text-slate-500 mt-[6px]">

                Appears on your homepage article cards.

              </p>

            </div>

            {/* RICH TEXT EDITOR */}

            <div className="min-w-0">

              <label className={labelStyle}>
                Article body
              </label>

              <RichTextEditor
                content={content}
                onChange={setContent}
              />

            </div>

          </div>

        </section>

        {/* PUBLISHING SETTINGS AND COVER IMAGE */}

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

              {/* DYNAMIC CATEGORY DROPDOWN */}

              <div>

                <label
                  htmlFor="article-category"
                  className={labelStyle}
                >
                  Category
                </label>

                <select
                  id="article-category"
                  value={category}
                  disabled={
                    categoriesLoading ||
                    categories.length === 0
                  }
                  onChange={(event) =>
                    setCategory(event.target.value)
                  }
                  className={`${inputStyle} disabled:opacity-50 disabled:cursor-not-allowed`}
                >

                  <option value="" disabled>

                    {categoriesLoading
                      ? "Loading categories..."
                      : "Select a category"}

                  </option>

                  {categories.map((item) => (

                    <option
                      key={item.id}
                      value={item.name}
                    >

                      {item.name}

                    </option>

                  ))}

                </select>

                {/* CATEGORY ERROR */}

                {categoryError && (

                  <p className="text-red-400 text-[12px] mt-[8px]">

                    {categoryError}

                  </p>

                )}

                {/* NO ACTIVE CATEGORIES */}

                {!categoriesLoading &&
                  !categoryError &&
                  categories.length === 0 && (

                    <p className="text-yellow-400 text-[12px] mt-[8px]">

                      No active categories available.

                    </p>

                  )}

                {!categoriesLoading &&
                  !categoryError &&
                  categories.length > 0 && (

                    <p className="text-[11px] text-slate-500 mt-[8px]">

                      {categories.length} active categories available.

                    </p>

                  )}

              </div>

              {/* DYNAMIC DEFAULT AUTHOR */}

              <div>

                <div className="flex items-center justify-between gap-[12px] mb-[8px]">

                  <label
                    htmlFor="article-author"
                    className="text-[12px] font-medium text-slate-300"
                  >
                    Author
                  </label>

                  {!settingsLoading &&
                    author === defaultAuthor && (

                      <span className="text-[10px] text-[#d5ad65]">

                        Default author

                      </span>

                    )}

                </div>

                <input
                  id="article-author"
                  value={settingsLoading ? "" : author}
                  disabled={settingsLoading}
                  onChange={(event) =>
                    setAuthor(event.target.value)
                  }
                  placeholder={
                    settingsLoading
                      ? "Loading default author..."
                      : defaultAuthor
                  }
                  className={`${inputStyle} disabled:opacity-50`}
                />

                {settingsLoading ? (

                  <p className="text-[11px] text-slate-500 mt-[8px]">

                    Retrieving publication settings...

                  </p>

                ) : (

                  <div className="flex flex-wrap items-center justify-between gap-[8px] mt-[8px]">

                    <p className="text-[11px] text-slate-500">

                      You can change the author for this article.

                    </p>

                    {author !== defaultAuthor && (

                      <button
                        type="button"
                        onClick={() =>
                          setAuthor(defaultAuthor)
                        }
                        className="text-[11px] text-[#d5ad65] hover:underline"
                      >

                        Reset to default

                      </button>

                    )}

                  </div>

                )}

                {settingsError && (

                  <p className="text-[11px] text-yellow-400 mt-[8px]">

                    {settingsError}

                  </p>

                )}

              </div>

              {/* FEATURED ARTICLE */}

              <div className="flex items-center justify-between gap-[15px] bg-[#0b1322] border border-slate-800 rounded-lg p-[16px]">

                <div>

                  <p className="text-[13px] font-medium">
                    Featured article
                  </p>

                  <p className="text-[11px] text-slate-500 mt-[5px]">
                    Display this story in the featured section.
                  </p>

                </div>

                <button
                  type="button"
                  role="switch"
                  aria-label="Featured article"
                  aria-checked={featured}
                  onClick={() =>
                    setFeatured((previous) => !previous)
                  }
                  className={`relative shrink-0 w-[42px] h-[24px] rounded-full transition ${
                    featured
                      ? "bg-[#d5ad65]"
                      : "bg-slate-700"
                  }`}
                >

                  <span
                    className={`absolute top-[3px] left-[3px] w-[18px] h-[18px] bg-white rounded-full transition-transform ${
                      featured
                        ? "translate-x-[18px]"
                        : "translate-x-0"
                    }`}
                  />

                </button>

              </div>

              {/* PUBLICATION STATUS */}

              <div className="border-t border-slate-800 pt-[18px]">

                <div className="flex items-center justify-between">

                  <span className="text-[12px] text-slate-500">
                    Publication status
                  </span>

                  <span className="text-[11px] text-yellow-400">
                    Not published
                  </span>

                </div>

              </div>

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
                Add a high-quality image that represents your story.
              </p>

              <CoverImageField
                onChange={setCoverImage}
              />

            </div>

          </section>

        </div>

        {/* COLLAPSIBLE SEO PANEL */}

        <section className={`${panelStyle} overflow-hidden`}>

          <button
            type="button"
            aria-expanded={seoOpen}
            onClick={() =>
              setSeoOpen((previous) => !previous)
            }
            className="w-full flex items-center justify-between gap-[16px] px-[20px] py-[20px] text-left hover:bg-[#192438] transition"
          >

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
                  Improve how your article appears in search results.
                </p>

              </div>

            </div>

            <ChevronDown
              size={18}
              className={`text-slate-400 shrink-0 transition-transform ${
                seoOpen ? "rotate-180" : ""
              }`}
            />

          </button>

          {seoOpen && (

            <div className="border-t border-slate-800 p-[20px] flex flex-col gap-[20px]">

              {/* META TITLE */}

              <div>

                <div className="flex items-center justify-between mb-[8px]">

                  <label
                    htmlFor="meta-title"
                    className="text-[12px] font-medium text-slate-300"
                  >
                    Meta title
                  </label>

                  <span className={`text-[11px] ${
                    metaTitle.length > 60
                      ? "text-yellow-400"
                      : "text-slate-500"
                  }`}>

                    {metaTitle.length}/60

                  </span>

                </div>

                <input
                  id="meta-title"
                  value={metaTitle}
                  onChange={(event) =>
                    setMetaTitle(event.target.value)
                  }
                  placeholder="Search engine headline..."
                  className={inputStyle}
                />

              </div>

              {/* META DESCRIPTION */}

              <div>

                <div className="flex items-center justify-between mb-[8px]">

                  <label
                    htmlFor="meta-description"
                    className="text-[12px] font-medium text-slate-300"
                  >
                    Meta description
                  </label>

                  <span className={`text-[11px] ${
                    metaDescription.length > 160
                      ? "text-yellow-400"
                      : "text-slate-500"
                  }`}>

                    {metaDescription.length}/160

                  </span>

                </div>

                <textarea
                  id="meta-description"
                  value={metaDescription}
                  onChange={(event) =>
                    setMetaDescription(event.target.value)
                  }
                  rows={3}
                  placeholder="Describe your article for search engines..."
                  className={inputStyle}
                />

              </div>

              {/* DYNAMIC SEARCH RESULT PREVIEW */}

              <div>

                <p className="text-[11px] text-slate-500 uppercase tracking-widest mb-[12px]">
                  Search result preview
                </p>

                <div className="bg-white rounded-lg p-[20px]">

                  <p className="text-[12px] text-slate-500 break-all">

                    {siteName} / articles /{" "}
                    {generateSlug(slug) || "your-article"}

                  </p>

                  <h3 className="text-[#1a0dab] text-[18px] font-medium mt-[8px] break-words">

                    {metaTitle ||
                      title ||
                      "Your article title"}{" "}
                    | {siteName}

                  </h3>

                  <p className="text-[13px] text-slate-600 leading-relaxed mt-[8px] break-words">

                    {metaDescription ||
                      excerpt ||
                      "Your article description will appear here."}

                  </p>

                </div>

              </div>

            </div>

          )}

        </section>

        {/* DYNAMIC WORKSPACE FOOTER */}

        <footer className="flex flex-wrap items-center justify-between gap-[12px] py-[30px] text-[11px] text-slate-500">

          <span>

            {siteName} Editorial Workspace

          </span>

          <span>

            {tagline}

          </span>

        </footer>

      </div>

    </main>
  );
}