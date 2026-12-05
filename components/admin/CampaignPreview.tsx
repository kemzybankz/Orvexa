"use client";

import { useState, useRef, useId } from "react";

import {
  Eye,
  Monitor,
  Smartphone,
  X,
  Mail,
} from "lucide-react";

type Props = {
  subject: string;
  previewText: string;
  content: string;
  siteName: string;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default function CampaignPreview({
  subject,
  previewText,
  content,
  siteName,
}: Props) {
  const [device, setDevice] = useState<
    "desktop" | "mobile"
  >("desktop");

  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  const emailHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />

      <meta name="viewport"
        content="width=device-width, initial-scale=1.0" />

      <meta http-equiv="Content-Security-Policy"
        content="default-src 'none'; style-src 'unsafe-inline'; img-src https:; base-uri 'none'; form-action 'none';" />

      <meta name="referrer" content="no-referrer" />

      <style>
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          padding: 20px 10px;
          background: #f1f3f6;
          font-family: Arial, sans-serif;
          color: #334155;
        }

        .email-container {
          max-width: 600px;
          margin: auto;
          background: #ffffff;
        }

        .email-header {
          background: #142943;
          padding: 35px 20px;
          text-align: center;
        }

        .email-logo {
          color: white;
          font-size: 30px;
          font-weight: bold;
          letter-spacing: 2px;
        }

        .email-logo span {
          color: #c39a61;
        }

        .email-tagline {
          color: #b9c5d3;
          font-size: 10px;
          letter-spacing: 2px;
          margin-top: 12px;
        }

        .email-content {
          padding: 35px 30px;
          overflow-wrap: anywhere;
          line-height: 1.8;
          font-size: 15px;
        }

        .email-label {
          color: #a67c43;
          font-size: 10px;
          font-weight: bold;
          letter-spacing: 2px;
        }

        .email-subject {
          font-family: Georgia, serif;
          font-size: 30px;
          line-height: 1.3;
          color: #142943;
          margin: 20px 0;
        }

        .email-intro {
          color: #64748b;
          font-size: 14px;
          margin-bottom: 24px;
        }

        .newsletter-body h1,
        .newsletter-body h2,
        .newsletter-body h3 {
          font-family: Georgia, serif;
          color: #142943;
          line-height: 1.4;
          margin: 25px 0 15px;
        }

        .newsletter-body p {
          margin: 0 0 18px;
        }

        .newsletter-body img {
          max-width: 100%;
          height: auto;
          border-radius: 5px;
          margin: 15px 0;
        }

        .newsletter-body a {
          color: #946b36;
          text-decoration: underline;
          pointer-events: none;
        }

        .newsletter-body blockquote {
          border-left: 3px solid #c39a61;
          padding-left: 18px;
          margin: 25px 0;
          color: #64748b;
          font-style: italic;
        }

        .newsletter-body hr {
          border: none;
          border-top: 1px solid #e2e8f0;
          margin: 28px 0;
        }

        .newsletter-body pre {
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          background: #f1f5f9;
          padding: 15px;
        }

        .email-footer {
          background: #142943;
          text-align: center;
          padding: 30px 20px;
          color: #b9c5d3;
          font-size: 11px;
          line-height: 1.8;
        }

        .email-footer strong {
          display: block;
          color: #ffffff;
          font-size: 14px;
          margin-bottom: 15px;
        }

        .unsubscribe {
          color: #d5ad65;
          text-decoration: underline;
          margin-top: 18px;
        }

        @media (max-width: 450px) {
          body {
            padding: 0;
          }

          .email-content {
            padding: 25px 20px;
          }

          .email-subject {
            font-size: 25px;
          }

          .email-header {
            padding: 28px 15px;
          }
        }
      </style>

    </head>

    <body>

      <div class="email-container">

        <header class="email-header">

          <div class="email-logo">
            ${escapeHtml(siteName.toUpperCase())}<span>.</span>
          </div>

          <div class="email-tagline">
            KNOW MORE. SEE FURTHER.
          </div>

        </header>

        <main class="email-content">

          <div class="email-label">
            THE ${escapeHtml(siteName.toUpperCase())} NEWSLETTER
          </div>

          <h1 class="email-subject">
            ${escapeHtml(subject || "Your newsletter subject")}
          </h1>

          ${
            previewText
              ? `<p class="email-intro">
                  ${escapeHtml(previewText)}
                 </p>`
              : ""
          }

          <hr style="
            border: none;
            border-top: 1px solid #e2e8f0;
            margin: 25px 0;
          " />

          <div class="newsletter-body">

            ${
              content ||
              "<p>Your newsletter content will appear here.</p>"
            }

          </div>

        </main>

        <footer class="email-footer">

          <strong>
            Stay curious. Stay informed.
          </strong>

          <p>
            You are receiving this email because you
            subscribed to ${escapeHtml(siteName)}.
          </p>

          <div class="unsubscribe">
            Unsubscribe from newsletter
          </div>

          <p>
            &copy; $2026
            ${escapeHtml(siteName)}.
            All rights reserved.
          </p>

        </footer>

      </div>

    </body>
    </html>
  `;

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="inline-flex items-center justify-center gap-[9px] border border-slate-700 hover:border-[#d5ad65] text-slate-300 hover:text-[#d5ad65] rounded-lg px-[18px] py-[12px] text-[13px] transition"
      >
        <Eye size={17} />

        Preview email

      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={headingId}
        className="fixed inset-0 m-auto w-[calc(100%-24px)] max-w-[1100px] max-h-[92dvh] overflow-auto bg-[#101a2c] border border-slate-700 rounded-xl text-white backdrop:bg-black/80 backdrop:backdrop-blur-sm"
      >

        {/* PREVIEW HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-[16px] p-[20px] border-b border-slate-800">

          <div className="flex items-center gap-[12px]">

            <div className="w-[42px] h-[42px] bg-[#d5ad65]/10 rounded-lg text-[#d5ad65] flex items-center justify-center">

              <Mail size={21} />

            </div>

            <div>

              <h2
                id={headingId}
                className="text-[17px] font-bold"
              >
                Email preview
              </h2>

              <p className="text-[11px] text-slate-500 mt-[5px]">
                Preview your newsletter before sending.
              </p>

            </div>

          </div>

          <button
            type="button"
            aria-label="Close preview"
            onClick={() => dialogRef.current?.close()}
            className="text-slate-400 hover:text-white"
          >
            <X size={23} />
          </button>

        </div>

        {/* DEVICE CONTROLS */}

        <div className="flex flex-wrap justify-center gap-[10px] p-[16px] border-b border-slate-800">

          <button
            type="button"
            aria-pressed={device === "desktop"}
            onClick={() => setDevice("desktop")}
            className={`flex items-center gap-[8px] rounded-lg px-[16px] py-[10px] text-[12px] transition ${
              device === "desktop"
                ? "bg-[#d5ad65] text-[#080f1e] font-semibold"
                : "bg-[#0b1322] text-slate-400"
            }`}
          >
            <Monitor size={17} />

            Desktop

          </button>

          <button
            type="button"
            aria-pressed={device === "mobile"}
            onClick={() => setDevice("mobile")}
            className={`flex items-center gap-[8px] rounded-lg px-[16px] py-[10px] text-[12px] transition ${
              device === "mobile"
                ? "bg-[#d5ad65] text-[#080f1e] font-semibold"
                : "bg-[#0b1322] text-slate-400"
            }`}
          >
            <Smartphone size={17} />

            Mobile

          </button>

        </div>

        {/* EMAIL PREVIEW */}

        <div className="bg-[#080f1e] p-[12px] md:p-[25px]">

          <div
            className="mx-auto transition-all duration-300"
            style={{
              width: "100%",
              maxWidth:
                device === "desktop"
                  ? "720px"
                  : "375px",
            }}
          >

            <iframe
              title="Newsletter email preview"
              srcDoc={emailHtml}
              sandbox=""
              referrerPolicy="no-referrer"
              className="w-full h-[60vh] bg-white border-0 rounded-lg"
            />

          </div>

        </div>

        {/* PREVIEW FOOTER */}

        <div className="flex flex-wrap justify-between items-center gap-[12px] p-[18px] border-t border-slate-800">

          <p className="text-[11px] text-slate-500">

            Actual appearance may vary between
            email applications.

          </p>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="bg-[#d5ad65] text-[#080f1e] font-semibold px-[20px] py-[10px] rounded-lg text-[12px]"
          >
            Back to editor
          </button>

        </div>

      </dialog>
    </>
  );
}
