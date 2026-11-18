import sanitizeHtml from "sanitize-html";

// Keep the tag and scheme lists in sync with cms-service-functions/src/rich-text.ts
// and cms/src/utils/rich-text.ts. Only the link target and rel are added here.
const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ["p", "br", "strong", "em", "u", "a", "h3", "h4", "ul", "ol", "li"],
  allowedAttributes: { a: ["href", "target", "rel"] },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesAppliedToAttributes: ["href"],
  allowProtocolRelative: false,
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer" }),
  },
};

const HTML_TAG_PATTERN = /<\/?[a-z][^>]*>/i;

// How legacy plain text (saved before rich text existed) is split into paragraphs.
export type LegacyTextStyle = "blankLines" | "lines" | "single";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function splitLegacyText(text: string, style: LegacyTextStyle): string[] {
  if (style === "blankLines") return text.split(/\n\s*\n/);
  if (style === "lines") return text.split("\n");
  return [text];
}

function legacyTextToHtml(text: string, style: LegacyTextStyle): string {
  return splitLegacyText(text, style)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${escapeHtml(block)}</p>`)
    .join("");
}

// Server-only: returns HTML that is safe to render with dangerouslySetInnerHTML.
export function toSafeRichText(value: string | undefined, legacyStyle: LegacyTextStyle): string {
  if (!value) return "";
  if (!HTML_TAG_PATTERN.test(value)) return legacyTextToHtml(value, legacyStyle);
  return sanitizeHtml(value, SANITIZE_OPTIONS);
}
