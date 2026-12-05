"use client";

/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useState } from "react";
import {
  Image as ImageIcon,
  Search,
  Copy,
  Check,
  Download,
  Eye,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CloudUpload,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { createClient } from "../../lib/supabase/client";
import ImageUploader from "./ImageUploader";

type MediaFile = {
  name: string;
  url: string;
  path: string;
  size: number;
  createdAt: string | null;
};

const PAGE_SIZE = 12;

export default function MediaLibrary() {
  const [supabase] = useState(() => createClient());

  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [showUpload, setShowUpload] = useState(false);

  const [selectedImage, setSelectedImage] =
    useState<MediaFile | null>(null);

  const [copied, setCopied] = useState("");
  const [downloading, setDownloading] = useState("");

  // LOAD IMAGES

  useEffect(() => {
    let cancelled = false;

    async function loadImages() {
      setLoading(true);
      setError("");

      try {
        const { data, error } = await supabase.storage
          .from("article-images")
          .list("articles", {
            limit: PAGE_SIZE + 1,
            offset: (page - 1) * PAGE_SIZE,

            sortBy: {
              column: "created_at",
              order: "desc",
            },

            search: search || undefined,
          });

        if (error) {
          throw new Error(error.message);
        }

        if (cancelled) return;

        const results = data || [];

        setHasNext(results.length > PAGE_SIZE);

        const images = results
          .slice(0, PAGE_SIZE)
          .filter((file) => file.id)
          .map((file) => {
            const path = `articles/${file.name}`;

            const { data } = supabase.storage
              .from("article-images")
              .getPublicUrl(path);

            return {
              name: file.name,
              path,
              url: data.publicUrl,
              size: Number(file.metadata?.size || 0),
              createdAt: file.created_at,
            };
          });

        setFiles(images);

      } catch (err) {
        if (!cancelled) {
          setFiles([]);
          setHasNext(false);

          setError(
            err instanceof Error
              ? err.message
              : "Unable to load images."
          );
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadImages();

    return () => {
      cancelled = true;
    };

  }, [supabase, search, page, refreshKey]);

  // REFRESH MEDIA LIBRARY

  const refreshImages = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  // COPY IMAGE URL

  async function copyImageUrl(file: MediaFile) {
    try {
      await navigator.clipboard.writeText(file.url);

      setCopied(file.path);

      window.setTimeout(() => {
        setCopied((current) =>
          current === file.path ? "" : current
        );
      }, 2000);

    } catch {
      setError("Unable to copy the image URL.");
    }
  }

  // DOWNLOAD IMAGE

  async function downloadImage(file: MediaFile) {
    setDownloading(file.path);
    setError("");

    try {
      const { data, error } = await supabase.storage
        .from("article-images")
        .download(file.path);

      if (error || !data) {
        throw new Error(
          error?.message || "Download failed."
        );
      }

      const url = URL.createObjectURL(data);

      const link = document.createElement("a");

      link.href = url;
      link.download = file.name;

      document.body.appendChild(link);

      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to download image."
      );

    } finally {
      setDownloading("");
    }
  }

  // FORMAT FILE SIZE

  function formatSize(size: number) {
    if (!size) return "Unknown size";

    if (size < 1024) {
      return `${size} B`;
    }

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  }

  // FORMAT DATE

  function formatDate(date: string | null) {
    if (!date) return "Unknown date";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div>

      {/* MEDIA LIBRARY HEADER */}

      <header className="flex flex-wrap items-center justify-between gap-[20px] mb-[28px]">

        <div>

          <p className="text-[10px] uppercase tracking-[2px] font-semibold text-[#d5ad65] mb-[10px]">
            Editorial workspace
          </p>

          <h1 className="text-[28px] md:text-[34px] font-bold tracking-tight">
            Media library
          </h1>

          <p className="text-[13px] text-slate-400 mt-[8px]">
            Upload, organise and reuse your publication images.
          </p>

        </div>

        <button
          type="button"
          onClick={() => setShowUpload(!showUpload)}
          className="inline-flex items-center gap-[9px] bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] rounded-lg px-[18px] py-[12px] text-[13px] font-bold transition"
        >
          <CloudUpload size={18} />

          Upload images

        </button>

      </header>

      {/* UPLOAD PANEL */}

      {showUpload && (

        <section className="bg-[#101a2c] border border-slate-800 rounded-xl p-[24px] mb-[24px]">

          <div className="flex items-center justify-between mb-[20px]">

            <h2 className="text-[16px] font-semibold">
              Upload a new image
            </h2>

            <button
              type="button"
              onClick={() => setShowUpload(false)}
              aria-label="Close upload panel"
              className="text-slate-400 hover:text-white"
            >
              <X size={20} />
            </button>

          </div>

          <ImageUploader
            onUpload={() => {
              setSearch("");
              setSearchInput("");
              setPage(1);
              refreshImages();
            }}
          />

        </section>

      )}

      {/* SEARCH BAR */}

      <section className="bg-[#101a2c] border border-slate-800 rounded-xl p-[18px] mb-[24px]">

        <form
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setSearch(searchInput.trim());
          }}
          className="flex flex-wrap items-center gap-[12px]"
        >

          <div className="relative flex-1 min-w-[200px]">

            <Search
              size={18}
              className="absolute left-[14px] top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="search"
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
              placeholder="Search images by filename..."
              className="w-full bg-[#0b1322] border border-slate-700 rounded-lg pl-[42px] pr-[14px] py-[12px] text-[13px] text-white outline-none focus:border-[#d5ad65]"
            />

          </div>

          <button
            type="submit"
            className="bg-[#d5ad65] text-[#080f1e] px-[20px] py-[12px] rounded-lg text-[13px] font-bold"
          >
            Search
          </button>

          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              setSearch("");
              setPage(1);
            }}
            className="border border-slate-700 px-[16px] py-[12px] rounded-lg text-[13px] text-slate-400 hover:text-white"
          >
            Reset
          </button>

          <button
            type="button"
            onClick={refreshImages}
            aria-label="Refresh media library"
            className="border border-slate-700 p-[12px] rounded-lg text-slate-400 hover:text-[#d5ad65]"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
          </button>

        </form>

      </section>

      {/* ERROR MESSAGE */}

      {error && (

        <div
          role="alert"
          className="flex items-center gap-[10px] bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-[16px] text-sm mb-[24px]"
        >

          <AlertCircle size={18} />

          {error}

        </div>

      )}

      {/* LOADING STATE */}

      {loading && (

        <div className="flex flex-col items-center justify-center py-[80px] gap-[16px]">

          <LoaderCircle
            size={32}
            className="animate-spin text-[#d5ad65]"
          />

          <p className="text-[13px] text-slate-400">
            Loading your media library...
          </p>

        </div>

      )}

      {/* EMPTY STATE */}

      {!loading && !error && files.length === 0 && (

        <section className="bg-[#101a2c] border border-slate-800 rounded-xl text-center py-[80px] px-[24px]">

          <div className="w-[80px] h-[80px] bg-[#192438] rounded-full flex items-center justify-center mx-auto mb-[20px]">

            <ImageIcon
              size={36}
              className="text-[#d5ad65]"
            />

          </div>

          <h2 className="text-[22px] font-semibold">
            No images found
          </h2>

          <p className="text-[13px] text-slate-500 mt-[10px]">
            Upload your first image or try a different search.
          </p>

          <button
            type="button"
            onClick={() => {
              setShowUpload(true);
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              });
            }}
            className="inline-flex items-center gap-[8px] bg-[#d5ad65] text-[#080f1e] rounded-lg px-[20px] py-[12px] text-[13px] font-bold mt-[24px]"
          >
            <CloudUpload size={17} />
            Upload image
          </button>

        </section>

      )}

      {/* IMAGE GALLERY */}

      {!loading && files.length > 0 && (

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-[20px]">

          {files.map((file) => (

            <article
              key={file.path}
              className="group bg-[#101a2c] border border-slate-800 hover:border-[#d5ad65]/40 rounded-xl overflow-hidden transition"
            >

              {/* IMAGE PREVIEW */}

              <button
                type="button"
                onClick={() => setSelectedImage(file)}
                className="relative block w-full h-[190px] overflow-hidden bg-[#192438]"
              >

                <img
                  src={file.url}
                  alt={file.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition flex items-center justify-center">

                  <Eye size={28} className="text-white" />

                </div>

              </button>

              {/* FILE DETAILS */}

              <div className="p-[16px]">

                <h3
                  title={file.name}
                  className="text-[12px] font-semibold truncate"
                >
                  {file.name}
                </h3>

                <div className="flex flex-wrap items-center justify-between gap-[8px] text-[11px] text-slate-500 mt-[10px]">

                  <span>{formatSize(file.size)}</span>

                  <span>{formatDate(file.createdAt)}</span>

                </div>

                {/* IMAGE ACTIONS */}

                <div className="flex items-center gap-[8px] border-t border-slate-800 pt-[14px] mt-[14px]">

                  <button
                    type="button"
                    onClick={() => copyImageUrl(file)}
                    className="flex-1 flex items-center justify-center gap-[7px] bg-[#d5ad65]/10 text-[#d5ad65] rounded-lg px-[10px] py-[10px] text-[11px] font-medium hover:bg-[#d5ad65]/20"
                  >

                    {copied === file.path ? (
                      <Check size={15} />
                    ) : (
                      <Copy size={15} />
                    )}

                    {copied === file.path
                      ? "Copied!"
                      : "Copy URL"}

                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedImage(file)}
                    aria-label="Preview image"
                    title="Preview image"
                    className="border border-slate-700 rounded-lg p-[10px] text-slate-400 hover:text-white"
                  >
                    <Eye size={16} />
                  </button>

                  <button
                    type="button"
                    disabled={downloading === file.path}
                    onClick={() => downloadImage(file)}
                    aria-label="Download image"
                    title="Download image"
                    className="border border-slate-700 rounded-lg p-[10px] text-slate-400 hover:text-[#d5ad65] disabled:opacity-50"
                  >

                    {downloading === file.path ? (
                      <LoaderCircle
                        size={16}
                        className="animate-spin"
                      />
                    ) : (
                      <Download size={16} />
                    )}

                  </button>

                </div>

              </div>

            </article>

          ))}

        </div>

      )}

      {/* PAGINATION */}

      {!loading && (files.length > 0 || page > 1) && (

        <div className="flex flex-wrap items-center justify-between gap-[16px] mt-[28px]">

          <p className="text-[12px] text-slate-500">
            Page {page} · {files.length} images
          </p>

          <div className="flex items-center gap-[10px]">

            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="flex items-center gap-[7px] border border-slate-700 text-slate-400 rounded-lg px-[14px] py-[10px] text-[12px] disabled:opacity-30"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <button
              type="button"
              disabled={!hasNext}
              onClick={() => setPage(page + 1)}
              className="flex items-center gap-[7px] border border-slate-700 text-slate-400 rounded-lg px-[14px] py-[10px] text-[12px] disabled:opacity-30"
            >
              Next
              <ChevronRight size={16} />
            </button>

          </div>

        </div>

      )}

      {/* FULL IMAGE PREVIEW MODAL */}

      {selectedImage && (

        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-[20px]"
          onClick={() => setSelectedImage(null)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setSelectedImage(null);
            }
          }}
        >

          <div
            onClick={(event) => event.stopPropagation()}
            className="bg-[#101a2c] border border-slate-700 rounded-xl w-full max-w-[900px] max-h-[90vh] overflow-y-auto"
          >

            <div className="flex items-center justify-between gap-[12px] p-[20px] border-b border-slate-800">

              <h2 className="text-[16px] font-semibold">
                Image preview
              </h2>

              <button
                autoFocus
                type="button"
                onClick={() => setSelectedImage(null)}
                aria-label="Close image preview"
                className="text-slate-400 hover:text-white"
              >
                <X size={23} />
              </button>

            </div>

            <div className="bg-[#080f1e] p-[20px]">

              <img
                src={selectedImage.url}
                alt={selectedImage.name}
                className="w-full max-h-[55vh] object-contain"
              />

            </div>

            <div className="p-[20px]">

              <p className="text-[13px] font-medium break-all">
                {selectedImage.name}
              </p>

              <p className="text-[12px] text-slate-500 mt-[8px]">
                {formatSize(selectedImage.size)} ·{" "}
                {formatDate(selectedImage.createdAt)}
              </p>

              <input
                readOnly
                value={selectedImage.url}
                className="w-full bg-[#0b1322] border border-slate-700 rounded-lg p-[12px] text-[12px] text-slate-400 mt-[18px]"
              />

              <div className="flex flex-wrap gap-[10px] mt-[18px]">

                <button
                  type="button"
                  onClick={() =>
                    copyImageUrl(selectedImage)
                  }
                  className="inline-flex items-center gap-[8px] bg-[#d5ad65] text-[#080f1e] rounded-lg px-[18px] py-[12px] text-[13px] font-bold"
                >
                  <Copy size={16} />

                  {copied === selectedImage.path
                    ? "Copied!"
                    : "Copy image URL"}

                </button>

                <button
                  type="button"
                  disabled={downloading === selectedImage.path}
                  onClick={() =>
                    downloadImage(selectedImage)
                  }
                  className="inline-flex items-center gap-[8px] border border-slate-700 rounded-lg px-[18px] py-[12px] text-[13px] text-slate-300 disabled:opacity-50"
                >
                  <Download size={16} />
                  Download
                </button>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}