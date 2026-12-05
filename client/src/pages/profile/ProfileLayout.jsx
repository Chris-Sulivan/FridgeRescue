import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ErrorMessage, Spinner } from '../../components/Feedback'
import { useAuth } from '../../context/auth-context'
import { foodApi, profileApi } from '../../api/services'
import useAsync from '../../hooks/useAsync'
import './ProfileLayout.css'
import './ProfileShell.css'
import '../Fridge.css'

const SECTIONS = [
  { to: '/profile/personal', label: 'Personal Info', icon: 'user' },
  { to: '/profile/preferences', label: 'Food Preferences', icon: 'food' },
  { to: '/profile/notifications', label: 'Notifications', icon: 'bell' },
  { to: '/profile/security', label: 'Account & Security', icon: 'lock' },
]

// Simple line icons that follow the text color (works in dark mode too)
const ICONS = {
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
    </>
  ),
  food: <path d="M6 3v7a2 2 0 0 0 4 0V3M8 10v11M16 3c-1.7 1.5-2 4-2 6s1 3 2 3v9" />,
  bell: (
    <>
      <path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  trash: <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />,
  logout: (
    <>
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
      <path d="M10 17l-5-5 5-5" />
      <path d="M5 12h11" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </>
  ),
  back: <path d="M15 18l-6-6 6-6" />,
  chevron: <path d="M9 18l6-6-6-6" />,
}

function Icon({ name }) {
  return (
    <svg
      className="profile-icon"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  )
}

// "Empty fridge": loads how many items there are, asks to confirm, then deletes them all
function EmptyFridgeDialog({ userId, onClose }) {
  const [foods, setFoods] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const cancelRef = useRef(null)

  useEffect(() => {
    cancelRef.current?.focus()
    foodApi
      .list(userId)
      .then(setFoods)
      .catch((err) => setError(err?.message || 'Could not load your fridge.'))
  }, [userId])

  async function emptyIt() {
    setBusy(true)
    setError('')
    try {
      await Promise.all(foods.map((food) => foodApi.remove(food.id ?? food._id)))
      setDone(true)
    } catch (err) {
      setError(err?.message || 'Could not empty the fridge. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const count = foods?.length ?? 0
  let title = 'Empty fridge?'
  let text = 'Checking your fridge…'
  if (done) {
    title = 'Fridge emptied'
    text = 'All items were removed.'
  } else if (foods && count === 0) {
    title = 'Already empty'
    text = 'There is nothing in your fridge to delete.'
  } else if (foods) {
    title = count === 1 ? 'Delete 1 item?' : `Delete all ${count} items?`
    text = "Your whole fridge will be emptied. This can't be undone."
  }

  return (
    <div className="fridge-overlay" onKeyDown={(event) => event.key === 'Escape' && !busy && onClose()}>
      <div className="fridge-dialog" role="dialog" aria-modal="true" aria-labelledby="empty-title">
        <h2 id="empty-title" className="fr-display fridge-dialog__title">{title}</h2>
        <p className="fridge-dialog__text">{text}</p>
        {error && <p className="fridge-dialog__error" role="alert">{error}</p>}
        <div className="fridge-dialog__actions">
          <button ref={cancelRef} type="button" className="fr-btn fr-btn--ghost" onClick={onClose} disabled={busy}>
            {done || count === 0 ? 'Close' : 'Cancel'}
          </button>
          {!done && count > 0 && (
            <button type="button" className="fr-btn fridge-btn--danger" onClick={emptyIt} disabled={busy}>
              {busy ? 'Deleting…' : count === 1 ? 'Delete it' : 'Delete everything'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// Spotify-style profile: one column, a gear button that opens a settings list,
// and a back button on every inner screen.
function ProfileLayout() {
  const { status, data, error, reload, setData } = useAsync(profileApi.get)
  const { user, logout } = useAuth()
  const [emptyOpen, setEmptyOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()

  const isMain = pathname === '/profile'
  const showSettings = isMain && searchParams.get('view') === 'settings'

  let backTo = null
  if (showSettings) backTo = '/profile'
  else if (!isMain) backTo = '/profile?view=settings'

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="profile-page">
      <div className="profile-topbar">
        {backTo ? (
          <Link to={backTo} className="profile-icon-button" aria-label="Back" title="Back">
            <Icon name="back" />
          </Link>
        ) : (
          <span />
        )}

        {isMain && !showSettings && (
          <Link
            to="/profile?view=settings"
            className="profile-icon-button"
            aria-label="Settings"
            title="Settings"
          >
            <Icon name="gear" />
          </Link>
        )}
      </div>

      {showSettings ? (
        <section className="profile-settings" aria-labelledby="settings-title">
          <h1 id="settings-title" className="profile-settings__title">Settings</h1>

          <ul className="profile-settings__list">
            {SECTIONS.map((section) => (
              <li key={section.to}>
                <Link to={section.to} className="profile-settings__row">
                  <Icon name={section.icon} />
                  <span className="profile-settings__label">{section.label}</span>
                  <Icon name="chevron" />
                </Link>
              </li>
            ))}
          </ul>

          <ul className="profile-settings__list">
            <li>
              <button
                type="button"
                className="profile-settings__row profile-settings__row--danger"
                onClick={() => setEmptyOpen(true)}
              >
                <Icon name="trash" />
                <span className="profile-settings__label">Empty fridge</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className="profile-settings__row profile-settings__row--danger"
                onClick={handleLogout}
              >
                <Icon name="logout" />
                <span className="profile-settings__label">Log out</span>
              </button>
            </li>
          </ul>
        </section>
      ) : (
        <div className="profile-content">
          {status === 'loading' && <Spinner label="Loading your profile…" />}
          {status === 'error' && <ErrorMessage message={error} onRetry={reload} />}
          {status === 'ready' && <Outlet context={{ profile: data, setProfile: setData }} />}
        </div>
      )}
      {emptyOpen && <EmptyFridgeDialog userId={user.id} onClose={() => setEmptyOpen(false)} />}
    </div>
  )
}

export default ProfileLayout
