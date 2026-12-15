import { useEffect, type CSSProperties } from 'react'
import { LogoPattern } from '../components/LogoPattern'
import schoolIcon from '../assets/figma/splash-school.svg'
import tupLogo from '../assets/figma/tup-logo.png'
import broughtByFill from '../assets/figma/brought-by-fill.png'
import broughtByFillDesktop from '../assets/figma/brought-by-fill-desktop.png'
import './Splash.css'

const SPLASH_DELAY_MS = 2000

export function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, SPLASH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [onDone])

  const creditFill = {
    '--credit-fill': `url(${broughtByFill})`,
    '--credit-fill-desktop': `url(${broughtByFillDesktop})`,
  } as CSSProperties

  return (
    <main className="splash" aria-label="Alumnifund">
      <LogoPattern className="splash__pattern" />

      <div className="splash__brand">
        <div className="splash__mark">
          <img src={schoolIcon} width={109} height={109} alt="" />
        </div>
        <h1 className="splash__wordmark">Alumnifund</h1>
        <p className="splash__tagline">Empowering teens. Improving life.</p>
      </div>

      <footer className="splash__credit">
        <img className="splash__credit-logo" src={tupLogo} alt="TEENS upskilling foundation" />
        <p className="splash__credit-text" style={creditFill}>
          Brought to you by TEENS upskilling foundation
        </p>
      </footer>
    </main>
  )
}
