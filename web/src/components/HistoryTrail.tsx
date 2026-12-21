import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import { recordEntry } from '../lib/historyTrail'

/** Records each page shown in this tab, for the school Back buttons. Renders nothing. */
export function HistoryTrail() {
  const location = useLocation()
  const type = useNavigationType()
  useEffect(() => {
    recordEntry(location.pathname, type)
  }, [location.key, location.pathname, type])
  return null
}
