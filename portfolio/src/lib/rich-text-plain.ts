const BLOCK_TAGS = new Set(["p", "h3", "h4", "li", "ul", "ol"]);

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, code: string) => {
    if (code[0] === "#") {
      const isHex = code[1] === "x" || code[1] === "X";
      const codePoint = parseInt(code.slice(isHex ? 2 : 1), isHex ? 16 : 10);
      return Number.isNaN(codePoint) ? entity : String.fromCodePoint(codePoint);
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? entity;
  });
}

interface ListState {
  isOrdered: boolean;
  count: number;
}

// Converts the sanitised rich-text HTML into lines of plain text for terminal mode.
// List items become "• item" or "1. item", indented by nesting level.
export function richTextToLines(html: string): string[] {
  const lines: string[] = [];
  const lists: ListState[] = [];
  let current = "";

  const endLine = () => {
    if (current.trim()) lines.push(current.trimEnd());
    current = "";
  };

  for (const token of html.split(/(<[^>]+>)/)) {
    const tag = token.match(/^<(\/?)([a-z0-9]+)/i);
    if (!tag) {
      const text = decodeEntities(token.replace(/\s+/g, " "));
      const isAtWordStart = current === "" || current.endsWith(" ");
      current += isAtWordStart ? text.replace(/^ /, "") : text;
      continue;
    }

    const isClosing = tag[1] === "/";
    const name = tag[2].toLowerCase();

    if (name === "br") {
      endLine();
    } else if (name === "ul" || name === "ol") {
      endLine();
      if (isClosing) lists.pop();
      else lists.push({ isOrdered: name === "ol", count: 0 });
    } else if (name === "li" && !isClosing) {
      endLine();
      const list = lists[lists.length - 1];
      const indent = "  ".repeat(Math.max(lists.length - 1, 0));
      if (list) list.count += 1;
      current = `${indent}${list?.isOrdered ? `${list.count}.` : "•"} `;
    } else if (BLOCK_TAGS.has(name) && !current.match(/^\s*(•|\d+\.) $/)) {
      endLine();
    }
  }
  endLine();

  return lines;
}
