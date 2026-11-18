// Keep in sync with cms-service-functions/src/rich-text.ts and portfolio/src/lib/rich-text.ts.
const HTML_TAG_PATTERN = /<\/?[a-z][^>]*>/i

// How legacy plain text (saved before rich text existed) is split into paragraphs.
export type LegacyTextStyle = "blankLines" | "lines" | "single"

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

const splitLegacyText = (text: string, style: LegacyTextStyle): string[] => {
  if (style === "blankLines") return text.split(/\n\s*\n/)
  if (style === "lines") return text.split("\n")
  return [text]
}

export const isHtml = (value: string) => HTML_TAG_PATTERN.test(value)

export const toRichTextHtml = (value: string, style: LegacyTextStyle): string => {
  if (!value || isHtml(value)) return value
  return splitLegacyText(value, style)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${escapeHtml(block)}</p>`)
    .join("")
}

const ALLOWED_LINK_PATTERN = /^(https?:\/\/|mailto:)/i

// Returns null when the URL uses a scheme the sanitiser would strip.
export const normaliseLinkUrl = (input: string): string | null => {
  const url = input.trim()
  if (!url) return null
  if (ALLOWED_LINK_PATTERN.test(url)) return url
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return null
  if (url.includes("@") && !url.includes("/")) return `mailto:${url}`
  return `https://${url}`
}
