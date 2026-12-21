import { type CSSProperties } from 'react'
import { LogoPattern } from './LogoPattern'
import schoolIcon from '../assets/splash/splash-school.svg'
import tupLogo from '../assets/splash/tup-logo.png'
import broughtByFill from '../assets/splash/brought-by-fill.png'
import broughtByFillDesktop from '../assets/splash/brought-by-fill-desktop.png'
import './AdminSplash.css'

/**
 * The admin app's loading screen, shown while the sign-in is checked. It
 * follows the alumni app's Splash (web/src/screens/Splash.tsx), with an
 * "Admin" label and a loading bar.
 */
export function AdminSplash() {
  const creditFill = {
    '--credit-fill': `url(${broughtByFill})`,
    '--credit-fill-desktop': `url(${broughtByFillDesktop})`,
  } as CSSProperties

  return (
    <main className="as" aria-busy="true">
      <LogoPattern className="as__pattern" />

      <div className="as__brand">
        <div className="as__mark">
          <img src={schoolIcon} width={109} height={109} alt="" />
        </div>
        <h1 className="as__wordmark">Alumnifund</h1>
        <p className="as__badge">Admin</p>
        <p className="as__tagline">Empowering teens. Improving life.</p>
        <div className="as__loader" aria-hidden="true">
          <span />
        </div>
        <p role="status" className="as__status">
          Checking your sign-in…
        </p>
      </div>

      <footer className="as__credit">
        <img className="as__credit-logo" src={tupLogo} alt="TEENS upskilling foundation" />
        <p className="as__credit-text" style={creditFill}>
          Brought to you by TEENS upskilling foundation
        </p>
      </footer>
    </main>
  )
}
