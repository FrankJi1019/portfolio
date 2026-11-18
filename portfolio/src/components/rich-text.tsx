interface RichTextProps {
  // Must already be sanitised (see toSafeRichText in src/lib/rich-text.ts).
  html: string;
  className?: string;
}

// Tailwind typography isn't installed, so style the allowed rich-text elements explicitly.
const RICH_TEXT_STYLES = [
  "space-y-3",
  "[&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-[var(--foreground)]",
  "[&_h4]:font-semibold [&_h4]:text-[var(--foreground)]",
  "[&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-5 [&_ol]:pl-5",
  "[&_li]:marker:text-accent/60 [&_li+li]:mt-1.5",
  "[&_a]:text-accent [&_a]:hover:underline",
].join(" ");

export function RichText({ html, className = "" }: RichTextProps) {
  if (!html) return null;
  return <div className={`${RICH_TEXT_STYLES} ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
