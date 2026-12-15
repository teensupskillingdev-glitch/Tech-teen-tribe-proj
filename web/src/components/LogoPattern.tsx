import './LogoPattern.css'

/**
 * Decorative rotated brand tiles. Size and gap come from CSS custom
 * properties (--pattern-size, --pattern-gap) so each screen and breakpoint
 * can scale it.
 */
export function LogoPattern({ className = '' }: { className?: string }) {
  return (
    <div className={`logo-pattern ${className}`} aria-hidden="true">
      <div className="logo-pattern__tiles">
        <span className="logo-pattern__tile logo-pattern__tile--a" />
        <span className="logo-pattern__tile logo-pattern__tile--b" />
        <span className="logo-pattern__tile logo-pattern__tile--c" />
        <span className="logo-pattern__tile logo-pattern__tile--d" />
        <span className="logo-pattern__tile logo-pattern__tile--e" />
      </div>
    </div>
  )
}
