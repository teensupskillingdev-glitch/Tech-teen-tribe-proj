import { useState, type ReactNode } from 'react'
import { trackProjectShare, type ShareChannel } from '../api'
import { displayUrl } from '../lib/project'
import whatsappIcon from '../assets/figma/share-whatsapp.svg'
import instagramIcon from '../assets/figma/share-instagram.svg'
import facebookIcon from '../assets/figma/share-facebook.svg'
import xIcon from '../assets/figma/share-x.svg'
import houseIcon from '../assets/figma/share-house.svg'
import './Share.css'

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

type Props = {
  /** Counted with trackProjectShare when known. */
  projectId?: string
  url: string
  /** Message that goes with the link. */
  text: string
}

/**
 * "Share to": WhatsApp, Instagram, Facebook and X. Instagram has no web
 * share link, so it opens the phone's share sheet, or copies the message
 * and link to paste into Instagram.
 */
export function ShareChannels({ projectId, url, text }: Props) {
  const [status, setStatus] = useState('')
  const track = (channel: ShareChannel) => {
    if (projectId) void trackProjectShare(projectId, channel)
  }

  const shareToInstagram = async () => {
    track('instagram')
    if (navigator.share) {
      try {
        await navigator.share({ text, url })
        return
      } catch (e) {
        if ((e as DOMException).name === 'AbortError') return
      }
    }
    setStatus(
      (await copyText(`${text} ${url}`))
        ? 'Message and link copied. Paste them into an Instagram story or post.'
        : `Copy this link to share on Instagram: ${url}`,
    )
  }

  const links: { channel: ShareChannel; label: string; icon: string; href: string }[] = [
    {
      channel: 'whatsapp',
      label: 'WhatsApp',
      icon: whatsappIcon,
      href: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
    },
    {
      channel: 'facebook',
      label: 'Facebook',
      icon: facebookIcon,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
    {
      channel: 'x',
      label: 'X',
      icon: xIcon,
      href: `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    },
  ]
  const [whatsapp, facebook, x] = links

  const linkButton = (l: (typeof links)[number]) => (
    <a
      key={l.channel}
      className="share-channel"
      href={l.href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track(l.channel)}
    >
      <span className={`share-channel__icon share-channel__icon--${l.channel}`}>
        <img src={l.icon} width={l.channel === 'x' ? 18 : 20} height={l.channel === 'x' ? 18 : 20} alt="" />
      </span>
      {l.label}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  )

  return (
    <section className="share-to" aria-labelledby="share-to-title">
      <h2 id="share-to-title" className="share-label">
        Share to
      </h2>
      <div className="share-channels">
        {linkButton(whatsapp)}
        <button type="button" className="share-channel" onClick={shareToInstagram}>
          <span className="share-channel__icon share-channel__icon--instagram">
            <img src={instagramIcon} width={20} height={20} alt="" />
          </span>
          Instagram
        </button>
        {linkButton(facebook)}
        {linkButton(x)}
      </div>
      <p className="share-status" role="status">
        {status}
      </p>
    </section>
  )
}

/** "Or copy the link": the address and a Copy button. */
export function CopyLink({ url, onCopied }: { url: string; onCopied?: () => void }) {
  const [copied, setCopied] = useState<boolean | null>(null)
  const copy = async () => {
    const ok = await copyText(url)
    setCopied(ok)
    if (ok) {
      onCopied?.()
      window.setTimeout(() => setCopied(null), 2000)
    }
  }
  return (
    <ActionBox
      title="Or copy the link"
      value={displayUrl(url)}
      action={copied ? 'Copied' : 'Copy'}
      onAction={copy}
      note={copied === false ? 'Your browser blocked copying. Select the link and copy it.' : ''}
    />
  )
}

/** A tinted box with a value and one action: "Copy" a link, "Save" a file. */
export function ActionBox({
  title,
  value,
  action,
  onAction,
  busy,
  note,
}: {
  title: string
  value: string
  action: string
  onAction: () => void
  busy?: boolean
  note?: ReactNode
}) {
  return (
    <section className="share-box">
      <h2 className="share-label">{title}</h2>
      <div className="share-box__field">
        <span className="share-box__value">{value}</span>
        <button type="button" className="share-box__action" onClick={onAction} disabled={busy} aria-live="polite">
          {action}
        </button>
      </div>
      <p className="share-status" role="status">
        {note}
      </p>
    </section>
  )
}

/** The tinted project card with the house picture. */
export function ShareCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="share-card">
      <span className="share-card__icon">
        <img src={houseIcon} width={64} height={64} alt="" />
      </span>
      <div className="share-card__body">
        <p className="share-card__title">{title}</p>
        {children}
      </div>
    </div>
  )
}
