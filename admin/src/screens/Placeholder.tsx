import { Link } from 'react-router'
import { paths } from '../paths'

/** Stand-in for admin screens that are designed in Figma but not built yet. */
export function Placeholder({ title }: { title: string }) {
  return (
    <main className="placeholder">
      <h1>{title}</h1>
      <p>This screen isn't built yet.</p>
      <Link to={paths.overview}>Back to overview</Link>
    </main>
  )
}

export function NotFound() {
  return (
    <main className="placeholder">
      <h1>Page not found</h1>
      <p>The link may be wrong, or the page may have moved.</p>
      <Link to={paths.overview}>Back to overview</Link>
    </main>
  )
}
