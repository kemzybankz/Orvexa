"use client";

/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import ImageUploader from "./ImageUploader";

type CoverImageFieldProps = {
  initialValue?: string;
  onChange?: (url: string) => void;
};

export default function CoverImageField({
  initialValue = "",
  onChange,
}: CoverImageFieldProps) {
  const [imageUrl, setImageUrl] = useState(initialValue);

  function updateImage(url: string) {
    setImageUrl(url);
    onChange?.(url);
  }

  return (
    <div className="flex flex-col gap-[16px]">

      {/* DIRECT IMAGE UPLOAD */}

      <ImageUploader onUpload={updateImage} />

      {/* DIVIDER */}

      <div className="flex items-center gap-[12px]">

        <div className="flex-1 h-px bg-slate-700" />

        <span className="text-xs text-slate-500">
          OR
        </span>

        <div className="flex-1 h-px bg-slate-700" />

      </div>

      {/* EXTERNAL IMAGE URL */}

      <div>

        <label className="block text-sm mb-[8px]">
          Image URL
        </label>

        <input
          type="url"
          name="cover_image"
          value={imageUrl}
          onChange={(e) => updateImage(e.target.value)}
          placeholder="https://example.com/image.jpg"
          className="w-full bg-[#0b1322] border border-slate-700 rounded-lg p-[14px] text-white outline-none focus:border-[#d5ad65]"
        />

        <p className="text-xs text-slate-500 mt-[8px]">
          Upload an image or paste an external image URL.
        </p>

      </div>

      {/* IMAGE PREVIEW */}

      {/^(https?:\/\/)/i.test(imageUrl) && (

        <div className="relative">

          <img
            src={imageUrl}
            alt="Cover image preview"
            className="w-full h-[220px] object-cover rounded-lg"
          />

          <button
            type="button"
            onClick={() => updateImage("")}
            className="absolute top-[10px] right-[10px] bg-red-600 hover:bg-red-700 text-white text-xs px-[12px] py-[8px] rounded-md"
          >
            Remove
          </button>

          <p className="text-xs text-slate-400 mt-[10px]">
            Cover image preview
          </p>

        </div>

      )}

    </div>
  );
}