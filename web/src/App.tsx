import { useCallback, useState } from 'react'
import { Route, Routes } from 'react-router'
import { paths } from './paths'
import { RequireSchool } from './components/RequireSchool'
import { ScrollToTop } from './components/ScrollToTop'
import { HistoryTrail } from './components/HistoryTrail'
import { Splash } from './screens/Splash'
import { Home } from './screens/Home'
import { Explore } from './screens/Explore'
import { ProjectDetails } from './screens/ProjectDetails'
import { NotFound, Placeholder } from './screens/Placeholder'
import { Contribute } from './screens/Contribute'
import { ContributionConfirmed } from './screens/ContributionConfirmed'
import { ShareReceipt } from './screens/ShareReceipt'
import { SitePage } from './screens/SitePage'
import { ShareProject } from './screens/ShareProject'
import { SchoolArea } from './components/SchoolLayout'
import { SchoolLogin } from './screens/school/SchoolLogin'
import { SchoolRegister } from './screens/school/SchoolRegister'
import { SchoolVerification } from './screens/school/SchoolVerification'
import { SchoolDashboard } from './screens/school/SchoolDashboard'
import { CreateProject, EditProject } from './screens/school/ProjectForm'
import { SchoolProject } from './screens/school/SchoolProject'
import { PostUpdate } from './screens/school/PostUpdate'
import { ProjectDonors } from './screens/school/ProjectDonors'
import { Donations } from './screens/school/Donations'
import { Donors } from './screens/school/Donors'
import { Inbox } from './screens/school/Inbox'
import { PledgeDetail } from './screens/school/PledgeDetail'
import { SchoolProfile } from './screens/school/SchoolProfile'

function App() {
  // The splash covers the first load only, whatever URL was opened, so a
  // shared project link lands on that project once the splash ends.
  const [showSplash, setShowSplash] = useState(true)
  const finishSplash = useCallback(() => setShowSplash(false), [])

  return (
    <>
      <ScrollToTop />
      <HistoryTrail />
      <Routes>
        {/* Alumni and supporters: no sign-in */}
        <Route index element={<Home />} />
        <Route path={paths.projects} element={<Explore />} />
        <Route path="/p/:slug" element={<ProjectDetails />} />
        <Route path="/p/:slug/contribute" element={<Contribute />} />
        <Route path="/p/:slug/contribute/:reference" element={<ContributionConfirmed />} />
        <Route path="/p/:slug/contribute/:reference/share" element={<ShareReceipt />} />
        <Route path="/p/:slug/share" element={<ShareProject />} />

        {/* Schools */}
        <Route path={paths.schoolRegister} element={<SchoolRegister />} />
        <Route path={paths.schoolLogin} element={<SchoolLogin />} />
        <Route path={paths.schoolDashboard} element={<RequireSchool />}>
          {/* Reachable before the admin approves the school */}
          <Route path="verification" element={<SchoolVerification />} />
          {/* Everything else needs an approved school */}
          <Route element={<SchoolArea />}>
            <Route index element={<SchoolDashboard />} />
            <Route path="projects/new" element={<CreateProject />} />
            <Route path="projects/:projectId" element={<SchoolProject />} />
            <Route path="projects/:projectId/edit" element={<EditProject />} />
            <Route path="updates/new" element={<PostUpdate />} />
            <Route path="project-donors" element={<ProjectDonors />} />
            <Route path="donations" element={<Donations />} />
            <Route path="donors" element={<Donors />} />
            <Route path="inbox" element={<Inbox />} />
            <Route path="inbox/:contributionId" element={<PledgeDetail />} />
            <Route path="profile" element={<SchoolProfile />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Footer pages */}
        <Route path={paths.trust} element={<Placeholder title="Trust & safety" />} />
        <Route path={paths.about} element={<Placeholder title="About Alumnifund" />} />
        <Route path={paths.help} element={<SitePage slug="help" />} />
        <Route path={paths.terms} element={<SitePage slug="terms" />} />

        <Route path="*" element={<NotFound />} />
      </Routes>

      {showSplash && <Splash onDone={finishSplash} />}
    </>
  )
}

export default App
