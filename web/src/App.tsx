import { useCallback, useState } from 'react'
import { Route, Routes } from 'react-router'
import { paths } from './paths'
import { RequireRole } from './components/RequireRole'
import { ScrollToTop } from './components/ScrollToTop'
import { Splash } from './screens/Splash'
import { Home } from './screens/Home'
import { NotFound, Placeholder } from './screens/Placeholder'

function App() {
  // The splash covers the first load only, whatever URL was opened, so a
  // shared project link lands on that project once the splash ends.
  const [showSplash, setShowSplash] = useState(true)
  const finishSplash = useCallback(() => setShowSplash(false), [])

  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Alumni and supporters: no sign-in */}
        <Route index element={<Home />} />
        <Route path={paths.projects} element={<Placeholder title="All projects" />} />
        <Route path="/p/:slug" element={<Placeholder title="Project details" />} />
        <Route path="/p/:slug/contribute" element={<Placeholder title="Contribute" />} />

        {/* Schools */}
        <Route path={paths.schoolRegister} element={<Placeholder title="Register as School" />} />
        <Route path={paths.schoolLogin} element={<Placeholder title="Log in as School" />} />
        <Route path={paths.schoolDashboard} element={<RequireRole role="school" loginPath={paths.schoolLogin} />}>
          <Route index element={<Placeholder title="School dashboard" />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Platform admin */}
        <Route path={paths.adminLogin} element={<Placeholder title="Admin sign in" />} />
        <Route path={paths.adminOverview} element={<RequireRole role="admin" loginPath={paths.adminLogin} />}>
          <Route index element={<Placeholder title="Admin overview" />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Footer pages */}
        <Route path={paths.trust} element={<Placeholder title="Trust & safety" />} />
        <Route path={paths.about} element={<Placeholder title="About Alumnifund" />} />
        <Route path={paths.help} element={<Placeholder title="Help" />} />

        <Route path="*" element={<NotFound />} />
      </Routes>

      {showSplash && <Splash onDone={finishSplash} />}
    </>
  )
}

export default App
