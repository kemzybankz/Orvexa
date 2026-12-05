"use client";

import { useRef, useState } from "react";
import { createClient } from "../../lib/supabase/client";

type ImageUploaderProps = {
  onUpload: (url: string) => void;
};

export default function ImageUploader({
  onUpload,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function uploadImage(file: File) {
    setError("");
    setSuccess(false);

    const allowedTypes: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/gif": "gif",
    };

    const extension = allowedTypes[file.type];

    if (!extension) {
      setError("Please select a JPG, PNG, WEBP or GIF image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");
      return;
    }

    setUploading(true);

    try {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (
        !user ||
        user.id !== process.env.NEXT_PUBLIC_ADMIN_UID
      ) {
        throw new Error("You must be signed in as an administrator.");
      }

      const fileName =
        `${crypto.randomUUID()}.${extension}`;

      const filePath = `articles/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("article-images")
        .upload(filePath, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data } = supabase.storage
        .from("article-images")
        .getPublicUrl(filePath);

      onUpload(data.publicUrl);

      setSuccess(true);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Image upload failed. Please try again."
      );

    } finally {
      setUploading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  return (
    <div className="space-y-[12px]">

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        disabled={uploading}
        onChange={(event) => {
          const file = event.target.files?.[0];

          if (file) {
            uploadImage(file);
          }
        }}
      />

      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="w-full border-2 border-dashed border-slate-600 hover:border-[#d5ad65] bg-[#0b1322] rounded-xl p-[30px] text-center transition disabled:opacity-50"
      >

        <div className="text-3xl mb-[12px]">
          {uploading ? "↻" : "↑"}
        </div>

        <p className="text-sm font-semibold text-[#d5ad65]">
          {uploading
            ? "Uploading image..."
            : "Click to upload an image"}
        </p>

        <p className="text-xs text-slate-400 mt-[8px]">
          JPG, PNG, WEBP or GIF
        </p>

        <p className="text-xs text-slate-500 mt-[5px]">
          Maximum file size: 5 MB
        </p>

      </button>

      {uploading && (
        <div className="h-[5px] bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full w-1/2 bg-[#d5ad65] animate-pulse rounded-full" />
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-[12px] text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg p-[12px] text-sm">
          Image uploaded successfully.
        </div>
      )}

    </div>
  );
}