import { Route, Routes } from 'react-router'
import { paths } from './paths'
import { RequireAdmin } from './components/RequireAdmin'
import { NotFound, Placeholder } from './screens/Placeholder'

function App() {
  return (
    <Routes>
      <Route path={paths.login} element={<Placeholder title="Admin sign in" />} />

      {/* Every other screen needs a signed-in admin */}
      <Route element={<RequireAdmin />}>
        <Route index element={<Placeholder title="Overview" />} />
        <Route path={paths.schools} element={<Placeholder title="School verification" />} />
        <Route path="/schools/:schoolId" element={<Placeholder title="Verify school" />} />
        <Route path={paths.projects} element={<Placeholder title="Project moderation" />} />
        <Route path="/projects/:projectId" element={<Placeholder title="Review project" />} />
        <Route path={paths.transactions} element={<Placeholder title="Transactions" />} />
        <Route path="/transactions/:contributionId" element={<Placeholder title="Transaction" />} />
        <Route path={paths.notes} element={<Placeholder title="Notes and follow-ups" />} />
        <Route path={paths.settings} element={<Placeholder title="Settings" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
