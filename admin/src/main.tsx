import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { endSessionIfBrowserRestarted } from './api'
import './index.css'
// Shared admin styles load before any screen's own stylesheet, so screens can override them.
import './components/AdminLayout.css'
import App from './App.tsx'

// Honour an unticked "Keep me signed in" before any screen checks the session.
await endSessionIfBrowserRestarted()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
