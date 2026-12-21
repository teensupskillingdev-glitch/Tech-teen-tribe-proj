import { useState } from 'react'
import eye from '../../assets/school/eye.svg'

type Props = {
  id: string
  className: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  autoComplete: 'current-password' | 'new-password'
  invalid?: boolean
  describedBy?: string
}

/** Password field with the design's eye button to show or hide it. */
export function PasswordInput({ id, className, value, onChange, placeholder, autoComplete, invalid, describedBy }: Props) {
  const [shown, setShown] = useState(false)
  return (
    <div className="sc-password">
      <input
        id={id}
        className={className}
        type={shown ? 'text' : 'password'}
        placeholder={placeholder}
        autoComplete={autoComplete}
        value={value}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        className="sc-password__toggle"
        aria-label={shown ? 'Hide password' : 'Show password'}
        aria-pressed={shown}
        aria-controls={id}
        onClick={() => setShown((s) => !s)}
      >
        <img src={eye} width={25} height={16} alt="" />
      </button>
    </div>
  )
}
