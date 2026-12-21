import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import chevronDown from '../assets/chevron-down-blue.svg'
import checkIcon from '../assets/check-blue.svg'
import './Dropdown.css'

export type DropdownOption<T extends string> = { value: T; label: string }

type Props<T extends string> = {
  options: DropdownOption<T>[]
  value: T | null
  onChange: (value: T) => void
  /** id of the element that names the control (visible or visually hidden). */
  labelId: string
  /** Shown on the button while nothing is chosen. */
  placeholder?: string
  /** 'link': blue text ("Most urgent ⌄"); 'field': a form box. */
  variant?: 'link' | 'field'
  invalid?: boolean
  /** Greyed out and can't be opened, e.g. while there are no options. */
  disabled?: boolean
  describedBy?: string
  className?: string
}

/**
 * A button that opens a styled list (a native select's menu can't be
 * styled). Follows the listbox pattern: arrows / Home / End move, Enter or
 * Space picks, Escape or Tab closes, clicking outside closes.
 */
export function Dropdown<T extends string>({
  options,
  value,
  onChange,
  labelId,
  placeholder = 'Select',
  variant = 'link',
  invalid,
  disabled,
  describedBy,
  className = '',
}: Props<T>) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const selectedIndex = options.findIndex((o) => o.value === value)

  useEffect(() => {
    if (!open) return
    listRef.current?.focus()
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  // Long lists scroll so the highlighted option stays in view.
  useEffect(() => {
    if (open) document.getElementById(`${id}-opt-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, active, id])

  const openList = () => {
    setActive(Math.max(0, selectedIndex))
    setOpen(true)
  }
  const close = (refocus = true) => {
    setOpen(false)
    if (refocus) buttonRef.current?.focus()
  }
  const pick = (index: number) => {
    onChange(options[index].value)
    close()
  }

  const onButtonKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      openList()
    }
  }
  const onListKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const last = options.length - 1
    const moves: Record<string, number> = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: last,
      PageDown: Math.min(active + 8, last),
      PageUp: Math.max(active - 8, 0),
    }
    if (e.key in moves) {
      e.preventDefault()
      setActive(moves[e.key])
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      pick(active)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'Tab') {
      close(false)
    }
  }

  const label = selectedIndex >= 0 ? options[selectedIndex].label : placeholder

  return (
    <div className={`dropdown dropdown--${variant} ${className}`} ref={rootRef}>
      <button
        ref={buttonRef}
        id={`${id}-button`}
        type="button"
        className={`dropdown__button${selectedIndex < 0 ? ' is-placeholder' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${labelId} ${id}-button`}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        aria-describedby={describedBy}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onButtonKey}
      >
        <span className="dropdown__value">{label}</span>
        <img className={`dropdown__chevron${open ? ' is-open' : ''}`} src={chevronDown} alt="" width={12} height={12} />
      </button>
      {open && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          className="dropdown__menu"
          role="listbox"
          tabIndex={-1}
          aria-labelledby={labelId}
          aria-activedescendant={`${id}-opt-${active}`}
          onKeyDown={onListKey}
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={i === selectedIndex}
              className={`dropdown__option${i === active ? ' is-active' : ''}`}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(i)}
            >
              {o.label}
              {i === selectedIndex && <img src={checkIcon} alt="" width={14} height={14} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
