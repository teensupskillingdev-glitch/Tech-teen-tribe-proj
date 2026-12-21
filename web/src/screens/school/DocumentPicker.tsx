import { useId, useState } from 'react'
import type { SchoolDocType } from '../../api'
import { fileSize } from '../../lib/format'
import { schoolDocTypes as docTypes } from '../../lib/schoolStatus'

export type PickedDocument = { key: string; file: File; docType: SchoolDocType }

/** Decided: school documents are PDF or Word (.docx) files only. */
const ACCEPT = '.pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const isAllowed = (file: File) => /\.(pdf|docx)$/i.test(file.name)

/** "Accreditation certificates": several files, each with its document type. */
export function DocumentPicker({
  documents,
  onChange,
  error,
  errorId,
  inputRef,
}: {
  documents: PickedDocument[]
  onChange: (docs: PickedDocument[]) => void
  error?: string
  errorId: string
  inputRef?: (el: HTMLInputElement | null) => void
}) {
  const ids = useId()
  const [dragging, setDragging] = useState(false)
  const [refused, setRefused] = useState('')
  const add = (files: FileList | null) => {
    if (!files) return
    const all = Array.from(files)
    const wrong = all.filter((f) => !isAllowed(f))
    setRefused(
      wrong.length === 0
        ? ''
        : `${wrong.map((f) => f.name).join(', ')} ${wrong.length === 1 ? 'isn’t' : 'aren’t'} a PDF or Word (.docx) file, so ${wrong.length === 1 ? 'it was' : 'they were'} left out.`,
    )
    // Each new file takes the first document type still missing, so three
    // files come out as the three required documents; the school can change it.
    const next: PickedDocument[] = []
    all.filter(isAllowed).forEach((file, i) => {
      const have = [...documents, ...next]
      const missing = docTypes.find((t) => !have.some((d) => d.docType === t.value))
      next.push({ key: `${file.name}-${file.size}-${Date.now()}-${i}`, file, docType: (missing ?? docTypes[0]).value })
    })
    onChange([...documents, ...next])
  }
  return (
    <div className="sr-field">
      <label className="sr-label" htmlFor={`${ids}-files`}>
        Accreditation certificates
      </label>
      <label
        className={`sr-drop${dragging ? ' is-dragging' : ''}${error ? ' is-invalid' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          add(e.dataTransfer.files)
        }}
      >
        <input
          ref={inputRef}
          id={`${ids}-files`}
          className="visually-hidden"
          type="file"
          multiple
          accept={ACCEPT}
          aria-describedby={error ? errorId : undefined}
          onChange={(e) => {
            add(e.target.files)
            e.target.value = ''
          }}
        />
        Upload your documents (e.g. Accreditation, Proof of address, Registration)
        <span className="sc-hint"> PDF or Word (.docx) files</span>
      </label>
      {refused && (
        <p className="sc-error" role="alert">
          {refused}
        </p>
      )}
      {documents.length > 0 && (
        <ul className="sr-docs">
          {documents.map((d) => (
            <li key={d.key} className="sr-doc">
              <span className="sr-doc__name">
                {d.file.name} <span className="sc-hint">· {fileSize(d.file.size)}</span>
              </span>
              <select
                className="sr-doc__type"
                aria-label={`Document type for ${d.file.name}`}
                value={d.docType}
                onChange={(e) =>
                  onChange(documents.map((x) => (x.key === d.key ? { ...x, docType: e.target.value as SchoolDocType } : x)))
                }
              >
                {docTypes.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              <button type="button" className="sr-doc__remove" onClick={() => onChange(documents.filter((x) => x.key !== d.key))}>
                Remove<span className="visually-hidden"> {d.file.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <p id={errorId} className="sc-error">
          {error}
        </p>
      )}
    </div>
  )
}
