import { useId } from 'react'
import { Link, useSearchParams } from 'react-router'
import { fetchMyProjects, fetchProjectDonors, type ProjectDonor } from '../../api'
import { paths } from '../../paths'
import { useApi } from '../../lib/useApi'
import { naira, shortDate } from '../../lib/format'
import { contributionLabel } from '../../lib/schoolStatus'
import { Dropdown } from '../../components/Dropdown'
import { SchoolSubPage } from '../../components/SchoolLayout'
import './School.css'

/**
 * "Alumni Donors" (iPhone 32). The design greys out "Send Email" for
 * anonymous donors; the reference lets a school email any giver through the
 * Inbox without seeing their address, so the button opens the pledge in the
 * Inbox for every donor (logged in the changes doc).
 */
export function ProjectDonors() {
  const ids = useId()
  const [params, setParams] = useSearchParams()
  const projectId = params.get('project')
  const projects = useApi(() => fetchMyProjects(), [])
  const donors = useApi(
    () => (projectId ? fetchProjectDonors(projectId) : Promise.resolve({ data: null, error: null })),
    [projectId],
  )
  const options = (projects.data ?? []).filter((p) => p.status !== 'draft').map((p) => ({ value: p.id, label: p.title }))

  return (
    <SchoolSubPage
      title="Alumni Donors"
      subtitle="Donor leads for your project"
      backTo={projectId ? paths.schoolProject(projectId) : paths.schoolDashboard}
    >
      <div className="sc-field">
        <span className="sc-label pf-label" id={`${ids}-project`}>
          Project
        </span>
        <Dropdown
          className="pf-dropdown"
          variant="field"
          labelId={`${ids}-project`}
          placeholder={projects.loading ? 'Loading…' : options.length ? 'Select project' : 'No submitted projects yet'}
          options={options}
          value={projectId}
          onChange={(id) => setParams({ project: id }, { replace: true })}
          disabled={options.length === 0}
        />
      </div>

      <div className="pd-head">
        <h2 className="pd-head__title">Donors</h2>
        <span className="pd-head__cols" aria-hidden="true">
          Name · Email · Amount · Date
        </span>
      </div>

      {!projectId ? (
        <p className="sc-state">Choose a project to see who gave to it.</p>
      ) : donors.error ? (
        <p role="alert" className="sc-state">
          We couldn’t load the donors: {donors.error.message}.{' '}
          <button type="button" onClick={donors.retry}>
            Try again
          </button>
        </p>
      ) : !donors.data ? (
        <p role="status" className="sc-state">
          Loading donors…
        </p>
      ) : donors.data.length === 0 ? (
        <p className="sc-state">No one has given to this project yet.</p>
      ) : (
        <ul className="pd-list">
          {donors.data.map((d) => (
            <DonorCard key={d.contributionId} donor={d} />
          ))}
        </ul>
      )}

      <p className="pd-note">Anonymous donors are masked. You can still email them through the Inbox without seeing their address.</p>
    </SchoolSubPage>
  )
}

function DonorCard({ donor: d }: { donor: ProjectDonor }) {
  return (
    <li className="pd-card">
      <div className="pd-card__top">
        <span className="pd-card__name">{d.isAnonymous ? 'Anonymous Donor' : d.name}</span>
        <span className="pd-card__amount">{naira(d.amount)}</span>
      </div>
      {d.isAnonymous ? (
        <p className="pd-card__meta">Contact details hidden · {shortDate(d.date)}</p>
      ) : (
        <>
          {d.email && <p className="pd-card__meta">{d.email}</p>}
          <p className="pd-card__meta">{shortDate(d.date)}</p>
        </>
      )}
      {d.status !== 'received' && <p className="pd-card__status">{contributionLabel[d.status]}</p>}
      <Link className="pd-card__email" to={paths.schoolPledge(d.contributionId)}>
        Send Email<span className="visually-hidden"> to {d.isAnonymous ? 'this anonymous donor' : d.name}</span>
      </Link>
    </li>
  )
}
