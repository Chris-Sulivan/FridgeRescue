import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ErrorMessage, Spinner } from '../../components/Feedback'
import ThemeToggle from '../../components/ThemeToggle'
import { useAuth } from '../../context/auth-context'
import { profileApi } from '../../api/services'
import useAsync from '../../hooks/useAsync'
import './ProfileLayout.css'
import './ProfileShell.css'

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
  moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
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

// Spotify-style profile: one column, a gear button that opens a settings list,
// and a back button on every inner screen.
function ProfileLayout() {
  const { status, data, error, reload, setData } = useAsync(profileApi.get)
  const { logout } = useAuth()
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
              <div className="profile-settings__row">
                <Icon name="moon" />
                <span className="profile-settings__label">Dark mode</span>
                <ThemeToggle />
              </div>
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
    </div>
  )
}

export default ProfileLayout
