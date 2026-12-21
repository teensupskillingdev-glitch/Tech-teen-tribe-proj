// Helpers for the Markdown pitch (see markdown.tsx).

/** The pitch without its marks, for one-line summaries such as cards. */
export function plainText(text: string) {
  return text
    .replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(?!\s)(.+?)\*/g, '$1')
    .replace(/^\s*(?:[-*•]|\d+[.)])\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
}
