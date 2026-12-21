export type SearchablePage = {
  slug: string;
  title: string;
  section: string;
  description: string;
  searchText: string;
};

export function toSearchText(mdx: string) {
  return splitByDelimiters(mdx, /^```.*$/m)
    .map(({ text, inside: isCode }) => (isCode ? text : proseToText(text)))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function proseToText(prose: string) {
  return splitByDelimiters(prose, /(`[^`\n]*`)/)
    .map(({ text, inside: isInlineCode }) =>
      isInlineCode ? text.slice(1, -1) : markdownToText(text),
    )
    .join("");
}

function markdownToText(markdown: string) {
  return markdown
    .replace(/^\|?[\s|:-]+\|?$/gm, "")
    .replace(/<\/?[A-Za-z][^>]*>/g, (tag) => ` ${tag.match(/title="([^"]*)"/)?.[1] ?? ""} `)
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(?<!\w)_([^_\n]+)_(?!\w)/g, "$1")
    .replace(/^\s*(#+|>|[-+]|\d+\.)\s+/gm, "")
    .replace(/\*/g, "")
    .replace(/\|/g, " ");
}

function splitByDelimiters(text: string, separator: RegExp) {
  return text.split(separator).map((part, index) => ({ text: part, inside: index % 2 === 1 }));
}

export function searchDocs(pages: SearchablePage[], query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return pages
    .map((page) => ({ page, score: score(page, words) }))
    .filter((match) => match.score > 0)
    .toSorted((a, b) => b.score - a.score)
    .map(({ page }) => ({
      slug: page.slug,
      title: page.title,
      section: page.section,
      excerpt: excerpt(page.searchText, words) ?? page.description,
    }));
}

export type SearchResult = ReturnType<typeof searchDocs>[number];

const excerptRadius = 8;

function excerpt(text: string, words: string[]) {
  const textWords = text.split(/\s+/);
  const index = textWords.findIndex((textWord) =>
    words.some((word) => hasWordStartingWith(textWord.toLowerCase(), word)),
  );
  if (index === -1) return undefined;
  const start = Math.max(0, index - excerptRadius);
  const end = Math.min(textWords.length, index + excerptRadius + 1);
  const before = start > 0 ? "…" : "";
  const after = end < textWords.length ? "…" : "";
  return before + textWords.slice(start, end).join(" ") + after;
}

function score(page: SearchablePage, words: string[]) {
  const fields = [
    { text: page.title.toLowerCase(), weight: 3 },
    { text: `${page.section} ${page.description}`.toLowerCase(), weight: 2 },
    { text: page.searchText.toLowerCase(), weight: 1 },
  ];
  let total = 0;
  for (const word of words) {
    const field = fields.find(({ text }) => hasWordStartingWith(text, word));
    if (!field) return 0;
    total += field.weight;
  }
  return total;
}

function hasWordStartingWith(text: string, prefix: string) {
  for (let index = text.indexOf(prefix); index !== -1; index = text.indexOf(prefix, index + 1)) {
    if (!/[\p{L}\p{N}]/u.test(text[index - 1] ?? "")) return true;
  }
  return false;
}
