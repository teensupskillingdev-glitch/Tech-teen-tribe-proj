import { fetchSitePage, type SitePageSlug } from '../api'
import { FlowPage } from '../components/FlowPage'
import { ErrorNote } from '../components/Discovery'
import { longDate } from '../lib/format'
import { Markdown } from '../lib/markdown'
import { useApi } from '../lib/useApi'
import { paths } from '../paths'
import './SitePage.css'

const titles = { help: 'Help and FAQs', terms: 'Terms and privacy' }

/** Help and Terms: admins write them in the admin app's Settings. Not in the designs. */
export function SitePage({ slug }: { slug: SitePageSlug }) {
  const page = useApi(() => fetchSitePage(slug), [slug])
  // While moving between the two pages, `data` is still the previous one.
  const data = page.data?.slug === slug ? page.data : null

  return (
    <FlowPage barTitle={titles[slug]} heading={titles[slug]} backTo={paths.home}>
      {page.error ? (
        <ErrorNote error={page.error} onRetry={page.retry} />
      ) : !data ? (
        <p className="state" role="status">
          Loading…
        </p>
      ) : data.sections.length === 0 ? (
        <p className="state">We're still writing this page. Please check back soon.</p>
      ) : (
        <div className="site-page">
          {data.sections.map((s, i) =>
            slug === 'help' ? (
              <details key={i} className="site-page__faq">
                <summary>{s.title}</summary>
                <Markdown text={s.body} />
              </details>
            ) : (
              <section key={i}>
                <h2>{s.title}</h2>
                <Markdown text={s.body} />
              </section>
            ),
          )}
          {data.updatedAt && <p className="site-page__date">Last updated {longDate(data.updatedAt)}</p>}
        </div>
      )}
    </FlowPage>
  )
}
