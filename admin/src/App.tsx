import { Route, Routes } from 'react-router'
import { paths } from './paths'
import { RequireAdmin } from './components/RequireAdmin'
import { NotFound } from './screens/Placeholder'
import { Login } from './screens/Login'
import { Overview } from './screens/Overview'
import { Schools } from './screens/Schools'
import { VerifySchool } from './screens/VerifySchool'
import { Projects } from './screens/Projects'
import { ReviewProject } from './screens/ReviewProject'
import { Transactions } from './screens/Transactions'
import { Notes } from './screens/Notes'
import { NewNote } from './screens/NewNote'
import { Categories } from './screens/Categories'
import { Settings } from './screens/Settings'
import { SitePageEditor } from './screens/SitePageEditor'

function App() {
  return (
    <Routes>
      <Route path={paths.login} element={<Login />} />

      {/* Every other screen needs a signed-in admin */}
      <Route element={<RequireAdmin />}>
        <Route index element={<Overview />} />
        <Route path={paths.schools} element={<Schools />} />
        <Route path="/schools/:schoolId" element={<VerifySchool />} />
        <Route path={paths.projects} element={<Projects />} />
        <Route path="/projects/:projectId" element={<ReviewProject />} />
        <Route path={paths.transactions} element={<Transactions />} />
        <Route path="/transactions/:contributionId" element={<Transactions />} />
        <Route path={paths.notes} element={<Notes />} />
        <Route path={paths.newNote} element={<NewNote />} />
        <Route path={paths.settings} element={<Settings />} />
        <Route path={paths.categories} element={<Categories />} />
        <Route path={paths.help} element={<SitePageEditor key="help" slug="help" />} />
        <Route path={paths.terms} element={<SitePageEditor key="terms" slug="terms" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
