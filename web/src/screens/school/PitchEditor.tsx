import { useRef, useState } from 'react'
import { Markdown } from '../../lib/markdown'

const BULLET = /^\s*[-*•]\s+/
const NUMBERED = /^\s*\d+[.)]\s+/

/**
 * The pitch box with the design's toolbar (decided: bold, italic, lists and
 * links). The buttons write Markdown into the text, and "Preview" shows it
 * as givers will see it. Underline is left out: Markdown has none.
 */
export function PitchEditor({
  id,
  value,
  onChange,
  invalid,
  describedBy,
}: {
  id: string
  value: string
  onChange: (value: string) => void
  invalid?: boolean
  describedBy?: string
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const [preview, setPreview] = useState(false)

  /** Puts the new text in, then selects [from, to] in the box. */
  const apply = (next: string, from: number, to: number) => {
    onChange(next)
    requestAnimationFrame(() => {
      const el = ref.current
      if (!el) return
      el.focus()
      el.setSelectionRange(from, to)
    })
  }

  const wrap = (mark: string, placeholder: string) => {
    const el = ref.current
    if (!el) return
    const { selectionStart: a, selectionEnd: b } = el
    const words = value.slice(a, b) || placeholder
    apply(value.slice(0, a) + mark + words + mark + value.slice(b), a + mark.length, a + mark.length + words.length)
  }

  const list = (kind: 'bullet' | 'numbered') => {
    const el = ref.current
    if (!el) return
    const { selectionStart: a, selectionEnd: b } = el
    const start = value.lastIndexOf('\n', a - 1) + 1
    const endAt = value.indexOf('\n', b)
    const end = endAt === -1 ? value.length : endAt
    const lines = value.slice(start, end).split('\n')
    const marker = kind === 'bullet' ? BULLET : NUMBERED
    // Pressing the button again on a list turns it back into plain lines.
    const already = lines.every((l) => marker.test(l))
    const next = lines
      .map((l, i) => {
        const bare = l.replace(BULLET, '').replace(NUMBERED, '')
        if (already) return bare
        return (kind === 'bullet' ? '- ' : `${i + 1}. `) + bare
      })
      .join('\n')
    apply(value.slice(0, start) + next + value.slice(end), start, start + next.length)
  }

  const link = () => {
    const el = ref.current
    if (!el) return
    const { selectionStart: a, selectionEnd: b } = el
    const words = value.slice(a, b) || 'link text'
    const url = 'https://'
    const inserted = `[${words}](${url})`
    // Select the address, ready to paste over.
    const urlAt = a + words.length + 3
    apply(value.slice(0, a) + inserted + value.slice(b), urlAt, urlAt + url.length)
  }

  return (
    <div className="pe">
      <div className="pe-bar">
        <div className="pe-tools" role="toolbar" aria-label="Format the pitch" aria-controls={id}>
          <Tool label="Bold" text="B" className="pe-tool--bold" disabled={preview} onClick={() => wrap('**', 'bold text')} />
          <Tool label="Italic" text="I" className="pe-tool--italic" disabled={preview} onClick={() => wrap('*', 'italic text')} />
          <Tool label="Bulleted list" text="• List" disabled={preview} onClick={() => list('bullet')} />
          <Tool label="Numbered list" text="1. List" disabled={preview} onClick={() => list('numbered')} />
          <Tool label="Link" text="Link" className="pe-tool--link" disabled={preview} onClick={link} />
        </div>
        <div className="pe-modes">
          <button type="button" className="pe-mode" aria-pressed={!preview} onClick={() => setPreview(false)}>
            Write
          </button>
          <button type="button" className="pe-mode" aria-pressed={preview} onClick={() => setPreview(true)}>
            Preview
          </button>
        </div>
      </div>
      {preview ? (
        <div className="pe-preview" aria-live="polite">
          {value.trim() ? <Markdown text={value} /> : <p className="sc-hint">Nothing to preview yet.</p>}
        </div>
      ) : (
        <textarea
          ref={ref}
          id={id}
          className="sc-input pf-input pf-pitch"
          rows={7}
          placeholder="Describe the project, who it helps and why it matters…"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
        />
      )}
    </div>
  )
}

function Tool({
  label,
  text,
  className = '',
  disabled,
  onClick,
}: {
  label: string
  text: string
  className?: string
  disabled: boolean
  onClick: () => void
}) {
  return (
    <button type="button" className={`pe-tool ${className}`} onClick={onClick} disabled={disabled} aria-label={label} title={label}>
      <span aria-hidden="true">{text}</span>
    </button>
  )
}
