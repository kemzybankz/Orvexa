import "server-only";

import sanitizeHtml from "sanitize-html";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type Props = {
  subject: string;
  previewText: string;
  content: string;
  siteName: string;
  siteUrl: string;
  unsubscribeUrl: string;
};

export function createDeliveryEmail({
  subject,
  previewText,
  content,
  siteName,
  siteUrl,
  unsubscribeUrl,
}: Props) {
  const safeContent = sanitizeHtml(content, {
    allowedTags: [
      "p", "br", "h1", "h2", "h3",
      "h4", "strong", "b", "em", "i",
      "u", "s", "ul", "ol", "li",
      "blockquote", "a", "img",
      "hr", "pre", "code",
    ],

    allowedAttributes: {
      a: ["href", "title", "style"],
      img: ["src", "alt", "title", "style"],
    },

    allowedStyles: {
      a: {
        color: [/^#946b36$/],
      },
      img: {
        "max-width": [/^100%$/],
        height: [/^auto$/],
      },
    },

    allowedSchemes: [
      "https",
      "http",
      "mailto",
    ],

    allowedSchemesByTag: {
      img: ["https"],
    },

    allowProtocolRelative: false,

    transformTags: {
      img: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          style: "max-width:100%;height:auto;",
        },
      }),

      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          style: "color:#946b36;",
        },
      }),
    },
  });

  return `
    <!DOCTYPE html>
    <html lang="en">

    <head>
      <meta charset="UTF-8" />

      <meta name="viewport"
        content="width=device-width, initial-scale=1.0" />
    </head>

    <body style="
      margin:0;
      background:#f1f3f6;
      font-family:Arial,sans-serif;
      color:#334155;
    ">

      <div style="
        display:none;
        max-height:0;
        overflow:hidden;
        opacity:0;
      ">
        ${escapeHtml(previewText)}
      </div>

      <table
        role="presentation"
        width="100%"
        cellspacing="0"
        cellpadding="0"
        style="background:#f1f3f6;"
      >

        <tr>
          <td align="center"
              style="padding:20px 10px;">

            <table
              role="presentation"
              width="100%"
              cellspacing="0"
              cellpadding="0"
              style="max-width:600px;background:#ffffff;"
            >

              <!-- EMAIL HEADER -->

              <tr>

                <td align="center" style="
                  background:#142943;
                  padding:35px 20px;
                ">

                  <div style="
                    color:#ffffff;
                    font-size:30px;
                    font-weight:bold;
                    letter-spacing:2px;
                  ">
                    ${escapeHtml(siteName.toUpperCase())}<span style="color:#c39a61;">.</span>
                  </div>

                  <p style="
                    color:#b9c5d3;
                    font-size:10px;
                    letter-spacing:2px;
                  ">
                    KNOW MORE. SEE FURTHER.
                  </p>

                </td>

              </tr>

              <!-- EMAIL CONTENT -->

              <tr>

                <td style="
                  padding:35px 25px;
                  font-size:15px;
                  line-height:1.8;
                  overflow-wrap:anywhere;
                ">

                  <p style="
                    color:#a67c43;
                    font-size:10px;
                    font-weight:bold;
                    letter-spacing:2px;
                  ">
                    THE ${escapeHtml(siteName.toUpperCase())} NEWSLETTER
                  </p>

                  <h1 style="
                    color:#142943;
                    font-family:Georgia,serif;
                    font-size:30px;
                    line-height:1.3;
                  ">
                    ${escapeHtml(subject)}
                  </h1>

                  <p style="
                    color:#64748b;
                    font-size:14px;
                  ">
                    ${escapeHtml(previewText)}
                  </p>

                  <hr style="
                    border:0;
                    border-top:1px solid #e2e8f0;
                    margin:25px 0;
                  " />

                  ${safeContent}

                  <div style="
                    text-align:center;
                    margin-top:35px;
                  ">

                    <a href="${escapeHtml(siteUrl)}"
                       style="
                         display:inline-block;
                         background:#142943;
                         color:#ffffff;
                         text-decoration:none;
                         padding:14px 24px;
                         border-radius:5px;
                         font-size:13px;
                         font-weight:bold;
                       ">

                      Explore our stories &rarr;

                    </a>

                  </div>

                </td>

              </tr>

              <!-- EMAIL FOOTER -->

              <tr>

                <td align="center" style="
                  background:#142943;
                  padding:30px 20px;
                  color:#b9c5d3;
                  font-size:11px;
                  line-height:1.8;
                ">

                  <strong style="
                    color:#ffffff;
                    font-size:14px;
                  ">

                    Stay curious. Stay informed.

                  </strong>

                  <p>
                    You are receiving this email because
                    you subscribed to ${escapeHtml(siteName)}.
                  </p>

                  <p>

                    <a href="${escapeHtml(unsubscribeUrl)}"
                       style="
                         color:#d5ad65;
                         text-decoration:underline;
                       ">

                      Unsubscribe from newsletter

                    </a>

                  </p>

                  <p>
                    &copy; ${new Date().getFullYear()}
                    ${escapeHtml(siteName)}.
                    All rights reserved.
                  </p>

                </td>

              </tr>

            </table>

          </td>
        </tr>

      </table>

    </body>
    </html>
  `;
}