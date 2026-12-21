import { Fragment, type ReactNode } from 'react'

/*
 * The project pitch is Markdown (decided): **bold**, *italic*, "- " and
 * "1. " lists, and [links](https://…). It's turned into React elements,
 * never inserted as HTML, so a pitch can't add scripts or styling.
 * Kept in step with admin/src/lib/markdown.tsx.
 */

const SAFE_URL = /^(https?:\/\/|mailto:)/i

type Block = { kind: 'p'; lines: string[] } | { kind: 'ul' | 'ol'; items: string[] }

const BULLET = /^\s*[-*•]\s+(.*)$/
const NUMBERED = /^\s*\d+[.)]\s+(.*)$/

function blocksOf(text: string): Block[] {
  const blocks: Block[] = []
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    const last = blocks[blocks.length - 1]
    const bullet = BULLET.exec(line)
    const numbered = bullet ? null : NUMBERED.exec(line)
    if (bullet || numbered) {
      const kind = bullet ? 'ul' : 'ol'
      const item = (bullet ?? numbered)![1]
      if (last && last.kind === kind) last.items.push(item)
      else blocks.push({ kind, items: [item] })
    } else if (!line.trim()) {
      blocks.push({ kind: 'p', lines: [] })
    } else if (last && last.kind === 'p') {
      last.lines.push(line)
    } else {
      blocks.push({ kind: 'p', lines: [line] })
    }
  }
  return blocks.filter((b) => (b.kind === 'p' ? b.lines.length > 0 : true))
}

// Earliest match wins; bold is tried before italic so "**" isn't read as two "*".
const INLINE = /\*\*(.+?)\*\*|\[([^\]\n]+)\]\(([^)\s]+)\)|\*(?!\s)(.+?)\*/

function inline(text: string, key = 'i'): ReactNode[] {
  const out: ReactNode[] = []
  let rest = text
  let n = 0
  while (rest) {
    const m = INLINE.exec(rest)
    if (!m) {
      out.push(rest)
      break
    }
    if (m.index > 0) out.push(rest.slice(0, m.index))
    const k = `${key}-${n++}`
    if (m[1] !== undefined) out.push(<strong key={k}>{inline(m[1], k)}</strong>)
    else if (m[2] !== undefined) {
      out.push(
        SAFE_URL.test(m[3]) ? (
          <a key={k} href={m[3]} target="_blank" rel="noopener noreferrer nofollow">
            {inline(m[2], k)}
          </a>
        ) : (
          m[0]
        ),
      )
    } else out.push(<em key={k}>{inline(m[4], k)}</em>)
    rest = rest.slice(m.index + m[0].length)
  }
  return out
}

/** A pitch, formatted. Plain text with line breaks shows as before. */
export function Markdown({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`md ${className}`}>
      {blocksOf(text).map((b, i) =>
        b.kind === 'p' ? (
          <p key={i}>
            {b.lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {inline(l, `${i}-${j}`)}
              </Fragment>
            ))}
          </p>
        ) : b.kind === 'ul' ? (
          <ul key={i}>
            {b.items.map((item, j) => (
              <li key={j}>{inline(item, `${i}-${j}`)}</li>
            ))}
          </ul>
        ) : (
          <ol key={i}>
            {b.items.map((item, j) => (
              <li key={j}>{inline(item, `${i}-${j}`)}</li>
            ))}
          </ol>
        ),
      )}
    </div>
  )
}
