import { Link, useParams } from 'react-router'
import { fetchContributionReceipt, type ContributionReceipt } from '../api'
import { paths } from '../paths'
import { useApi } from '../lib/useApi'
import { naira } from '../lib/format'
import { isAnonymousReceipt } from '../lib/receipt'
import { FlowError, FlowPage } from '../components/FlowPage'
import arrowRight from '../assets/figma/arrow-right.svg'
import './Contribution.css'

/**
 * Contribute, step 2 of 2 (/p/:slug/contribute/:reference). The design's
 * "Payment successful" reads "Pledge received", as the API reference asks:
 * no money has moved yet.
 */
export function ContributionConfirmed() {
  const { slug = '', reference = '' } = useParams()
  const receipt = useApi(() => fetchContributionReceipt(reference), [reference])
  const r = receipt.data

  return (
    <FlowPage barTitle="Contribute" heading="Contribute" backTo={paths.project(slug)}>
      {receipt.loading && !r && <p className="cf-state">Loading your receipt…</p>}
      {receipt.error && <FlowError error={receipt.error} onRetry={receipt.retry} />}
      {r && (
        <div className="cf-panel cf-done">
          <header className="cf-done__intro">
            <p className="cf-eyebrow cf-eyebrow--spaced">Confirmation · Step 2 of 2</p>
            <h2 className="cf-done__title">Pledge received.</h2>
            <p className="cf-done__lead">
              Your request to contribute {naira(r.amount)} to “{r.projectTitle}” has been received. Thank you for
              supporting {r.schoolName}.
            </p>
          </header>

          <section className="cf-success" aria-labelledby="cf-success-title">
            <div>
              <h3 id="cf-success-title" className="cf-success__title">
                Contribution confirmed
              </h3>
              <p className="cf-success__lead">Your support is now on its way to the school.</p>
            </div>
            <dl className="cf-success__rows">
              <div className="cf-success__row">
                <dt>Project support</dt>
                <dd>{naira(r.amount)}</dd>
              </div>
              <div className="cf-success__row">
                <dt>Visible as</dt>
                <dd>{r.visibleAs}</dd>
              </div>
              <div className="cf-success__row">
                <dt>Transaction ID</dt>
                <dd>{r.reference}</dd>
              </div>
              <hr className="cf-divider" />
              <div className="cf-success__row cf-success__row--total">
                <dt>Total</dt>
                <dd>{naira(r.amount)}</dd>
              </div>
            </dl>
            <div className="cf-success__actions">
              <Link className="cf-btn cf-btn--green cf-btn--tall" to={paths.project(slug)}>
                Done
              </Link>
              <Link className="cf-btn cf-btn--white cf-btn--tall" to={paths.receiptShare(slug, r.reference)}>
                Share update
                <img src={arrowRight} width={18} height={18} alt="" />
              </Link>
            </div>
          </section>

          <ReceiptNote receipt={r} />
        </div>
      )}
    </FlowPage>
  )
}

/**
 * What the giver's receipt email says, per the API reference ("Pledges and
 * receipts" and "Anonymous givers"): the school emails them through Alumni
 * Fund, and an anonymous giver's name isn't shared.
 */
export function ReceiptNote({ receipt: r }: { receipt: ContributionReceipt }) {
  const anonymous = isAnonymousReceipt(r)
  return (
    <div className="cf-note">
      <p className="cf-note__title">Receipt</p>
      <p>
        A copy of your receipt has been sent to your email. {r.schoolName || 'The school'} will email you through
        Alumni Fund with how to complete your pledge.{anonymous ? ' Your name was not shared with the school.' : ''}
      </p>
    </div>
  )
}
