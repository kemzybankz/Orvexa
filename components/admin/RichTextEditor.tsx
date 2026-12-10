"use client";

import { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import ImageUploader from "./ImageUploader";

type RichTextEditorProps = {
  content: string;
  onChange?: (content: string) => void;
  name?: string;
};

function prepareContent(content: string) {
  if (!content) return "";

  if (
    /^<(p|h[1-6]|div|ul|ol|blockquote|pre|img|hr)\b/i.test(
      content.trim()
    )
  ) {
    return content;
  }

  const escaped = content
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return escaped
    .split(/\r?\n/)
    .map((line) => `<p>${line || "<br>"}</p>`)
    .join("");
}

export default function RichTextEditor({
  content,
  onChange,
  name = "content",
}: RichTextEditorProps) {

  const [showImagePanel, setShowImagePanel] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [imageError, setImageError] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,

    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },

        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: "https",
        },
      }),

      Image.configure({
        allowBase64: false,
      }),
    ],

    content: prepareContent(content),

    editorProps: {
      attributes: {
        class:
          "kloptic-editor-content min-h-[350px] p-[20px] outline-none",
      },
    },

    onUpdate: ({ editor }) => {
      onChange?.(
        editor.isEmpty ? "" : editor.getHTML()
      );
    },
  });

  if (!editor) {
    return (
      <div className="bg-[#0b1322] border border-slate-700 rounded-lg p-[30px] text-slate-400">
        Loading editor...
      </div>
    );
  }

  function addLink() {
    if (!editor) return;

    const previousUrl = editor.getAttributes("link").href;

    const url = window.prompt(
      "Enter a website URL",
      previousUrl || "https://"
    );

    if (url === null) return;

    if (url === "") {
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .unsetLink()
        .run();

      return;
    }

    if (!/^https?:\/\//i.test(url)) {
      alert("Please enter a valid HTTP or HTTPS URL.");
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url })
      .run();
  }

  function closeImagePanel() {
    setShowImagePanel(false);
    setImageUrl("");
    setImageAlt("");
    setImageError("");
  }

  function insertImage() {
    if (!editor) return;

    setImageError("");

    const url = imageUrl.trim();

    if (!/^https?:\/\//i.test(url)) {
      setImageError("Please upload an image or enter a valid image URL.");
      return;
    }

    const inserted = editor
      .chain()
      .focus()
      .setImage({
        src: url,
        alt: imageAlt.trim(),
      })
      .run();

    if (!inserted) {
      setImageError("Unable to insert image.");
      return;
    }

    closeImagePanel();
  }

  const tools = [
    {
      label: "Paragraph",
      action: () =>
        editor.chain().focus().setParagraph().run(),
      active: editor.isActive("paragraph"),
    },
    {
      label: "H1",
      action: () =>
        editor.chain().focus().toggleHeading({ level: 1 }).run(),
      active: editor.isActive("heading", { level: 1 }),
    },
    {
      label: "H2",
      action: () =>
        editor.chain().focus().toggleHeading({ level: 2 }).run(),
      active: editor.isActive("heading", { level: 2 }),
    },
    {
      label: "H3",
      action: () =>
        editor.chain().focus().toggleHeading({ level: 3 }).run(),
      active: editor.isActive("heading", { level: 3 }),
    },
    {
      label: "Bold",
      action: () =>
        editor.chain().focus().toggleBold().run(),
      active: editor.isActive("bold"),
    },
    {
      label: "Italic",
      action: () =>
        editor.chain().focus().toggleItalic().run(),
      active: editor.isActive("italic"),
    },
    {
      label: "Underline",
      action: () =>
        editor.chain().focus().toggleUnderline().run(),
      active: editor.isActive("underline"),
    },
    {
      label: "Strike",
      action: () =>
        editor.chain().focus().toggleStrike().run(),
      active: editor.isActive("strike"),
    },
    {
      label: "• List",
      action: () =>
        editor.chain().focus().toggleBulletList().run(),
      active: editor.isActive("bulletList"),
    },
    {
      label: "1. List",
      action: () =>
        editor.chain().focus().toggleOrderedList().run(),
      active: editor.isActive("orderedList"),
    },
    {
      label: "Quote",
      action: () =>
        editor.chain().focus().toggleBlockquote().run(),
      active: editor.isActive("blockquote"),
    },
    {
      label: "Link",
      action: addLink,
      active: editor.isActive("link"),
    },
    {
      label: "Image",
      action: () =>
        setShowImagePanel((previous) => !previous),
      active: showImagePanel,
    },
    {
      label: "Divider",
      action: () =>
        editor.chain().focus().setHorizontalRule().run(),
      active: false,
    },
    {
      label: "Undo",
      action: () =>
        editor.chain().focus().undo().run(),
      active: false,
    },
    {
      label: "Redo",
      action: () =>
        editor.chain().focus().redo().run(),
      active: false,
    },
  ];

  const text = editor.getText().trim();

  const wordCount = text
    ? text.split(/\s+/).length
    : 0;

  const inputStyle =
    "w-full bg-[#0b1322] border border-slate-700 rounded-lg p-[12px] text-white outline-none focus:border-[#d5ad65]";

  return (
    <div className="border border-slate-700 rounded-xl overflow-hidden bg-[#0b1322]">

      {/* TOOLBAR */}

      <div className="flex flex-wrap gap-[6px] p-[12px] bg-[#192438] border-b border-slate-700">

        {tools.map((tool) => (

          <button
            key={tool.label}
            type="button"
            aria-pressed={tool.active}
            onMouseDown={(event) => event.preventDefault()}
            onClick={tool.action}
            className={`px-[12px] py-[8px] rounded-md text-xs font-medium transition ${
              tool.active
                ? "bg-[#d5ad65] text-[#080f1e]"
                : "text-slate-300 hover:bg-slate-700 hover:text-white"
            }`}
          >
            {tool.label}
          </button>

        ))}

      </div>

      {/* IMAGE UPLOAD PANEL */}

      {showImagePanel && (

        <div className="bg-[#101a2c] border-b border-slate-700 p-[20px]">

          <div className="flex items-center justify-between mb-[20px]">

            <h3 className="text-lg font-bold text-white">
              Insert image
            </h3>

            <button
              type="button"
              onClick={closeImagePanel}
              className="text-slate-400 hover:text-white text-xl"
              aria-label="Close image panel"
            >
              ×
            </button>

          </div>

          <div className="flex flex-col gap-[16px]">

            {/* UPLOAD FROM LAPTOP */}

            <ImageUploader
              onUpload={(url) => {
                setImageUrl(url);
                setImageError("");
              }}
            />

            {/* DIVIDER */}

            <div className="flex items-center gap-[12px]">

              <div className="flex-1 h-px bg-slate-700" />

              <span className="text-xs text-slate-500">
                OR
              </span>

              <div className="flex-1 h-px bg-slate-700" />

            </div>

            {/* IMAGE URL */}

            <div>

              <label className="block text-sm mb-[8px]">
                Image URL
              </label>

              <input
                type="url"
                value={imageUrl}
                onChange={(event) =>
                  setImageUrl(event.target.value)
                }
                placeholder="https://example.com/image.jpg"
                className={inputStyle}
              />

            </div>

            {/* ALT TEXT */}

            <div>

              <label className="block text-sm mb-[8px]">
                Alternative text
              </label>

              <input
                value={imageAlt}
                onChange={(event) =>
                  setImageAlt(event.target.value)
                }
                placeholder="Describe what the image shows..."
                className={inputStyle}
              />

              <p className="text-xs text-slate-500 mt-[8px]">
                Helps improve accessibility and image SEO.
              </p>

            </div>

            {/* IMAGE PREVIEW */}

            {/^(https?:\/\/)/i.test(imageUrl) && (

              <div>

                {/* eslint-disable-next-line @next/next/no-img-element */}

                <img
                  src={imageUrl}
                  alt={imageAlt || "Image preview"}
                  className="w-full max-h-[280px] object-contain bg-[#080f1e] rounded-lg"
                />

              </div>

            )}

            {imageError && (

              <p className="text-red-400 text-sm">
                {imageError}
              </p>

            )}

            {/* IMAGE ACTIONS */}

            <div className="flex flex-wrap justify-end gap-[12px]">

              <button
                type="button"
                onClick={closeImagePanel}
                className="border border-slate-700 rounded-lg px-[18px] py-[10px] text-slate-400"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={insertImage}
                disabled={!imageUrl.trim()}
                className="bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] font-bold rounded-lg px-[20px] py-[10px] disabled:opacity-50"
              >
                Insert image
              </button>

            </div>

          </div>

        </div>

      )}

      {/* ARTICLE EDITOR */}

      <EditorContent editor={editor} />

      {/* FORM VALUE */}

      <input
        type="hidden"
        name={name}
        value={editor.isEmpty ? "" : editor.getHTML()}
      />

      {/* EDITOR FOOTER */}

      <div className="flex flex-wrap justify-between gap-[12px] bg-[#192438] border-t border-slate-700 px-[16px] py-[12px]">

        <span className="text-xs text-slate-400">
          Kloptic Rich Text Editor
        </span>

        <span className="text-xs text-slate-400">
          {wordCount} words · {text.length} characters
        </span>

      </div>

    </div>
  );
}