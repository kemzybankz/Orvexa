import sanitizeHtml from "sanitize-html";

export function formatArticleContent(content: string) {
  if (!content) return "";

  const isHtml =
    /^<(p|h[1-6]|div|ul|ol|blockquote|pre|img|hr)\b/i.test(
      content.trim()
    );

  const escaped = content
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const html = isHtml
    ? content
    : escaped
        .split(/\r?\n/)
        .map((line) => `<p>${line || "<br>"}</p>`)
        .join("");

  return sanitizeHtml(html, {
    allowedTags: [
      "p",
      "br",
      "h1",
      "h2",
      "h3",
      "h4",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "del",
      "ul",
      "ol",
      "li",
      "blockquote",
      "a",
      "img",
      "hr",
      "pre",
      "code",
    ],

    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      ol: ["start"],
    },

    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      img: ["http", "https"],
    },
    allowProtocolRelative: false,

    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        target: "_blank",
        rel: "noopener noreferrer",
      }),
    },
  });
}

export function getArticleReadingTime(content: string) {
  const html = formatArticleContent(content);

  const plainText = sanitizeHtml(
    html.replace(/<[^>]+>/g, " "),
    {
      allowedTags: [],
      allowedAttributes: {},
    }
  )
    .replace(/&nbsp;/g, " ")
    .trim();

  const words = plainText
    ? plainText.split(/\s+/).length
    : 0;

  return Math.max(1, Math.ceil(words / 200));
}