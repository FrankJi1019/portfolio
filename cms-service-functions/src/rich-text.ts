import sanitizeHtml from "sanitize-html"

// Keep in sync with cms/src/utils/rich-text.ts and portfolio/src/lib/rich-text.ts.
const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
    allowedTags: ["p", "br", "strong", "em", "u", "a", "h3", "h4", "ul", "ol", "li"],
    allowedAttributes: { a: ["href"] },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesAppliedToAttributes: ["href"],
    allowProtocolRelative: false,
}

const HTML_TAG_PATTERN = /<\/?[a-z][^>]*>/i

// Legacy entries are plain text. They are stored as-is, because the site and CMS
// escape them on render, and sanitising would double-encode characters such as "&".
const sanitizeRichText = (value: unknown): unknown => {
    if (typeof value !== "string" || !HTML_TAG_PATTERN.test(value)) return value
    return sanitizeHtml(value, SANITIZE_OPTIONS)
}

const sanitizeDescriptions = (entries: unknown): unknown => {
    if (!Array.isArray(entries)) return entries
    return entries.map((entry) =>
        entry && typeof entry === "object"
            ? { ...entry, description: sanitizeRichText((entry as { description?: unknown }).description) }
            : entry
    )
}

const RICH_TEXT_SECTIONS: Record<string, (content: Record<string, unknown>) => Record<string, unknown>> = {
    about: (content) => ({ ...content, about: sanitizeRichText(content.about) }),
    experience: (content) => ({ ...content, experience: sanitizeDescriptions(content.experience) }),
    education: (content) => ({ ...content, education: sanitizeDescriptions(content.education) }),
    projects: (content) => ({ ...content, projects: sanitizeDescriptions(content.projects) }),
}

const sanitizeSectionContent = (section: string, content: unknown): unknown => {
    const sanitize = RICH_TEXT_SECTIONS[section]
    if (!sanitize || !content || typeof content !== "object" || Array.isArray(content)) return content
    return sanitize(content as Record<string, unknown>)
}

export { sanitizeSectionContent }
