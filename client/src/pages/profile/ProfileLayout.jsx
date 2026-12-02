import { NavLink, Outlet } from 'react-router-dom'
import { ErrorMessage, Spinner } from '../../components/Feedback'
import { profileApi } from '../../api/services'
import useAsync from '../../hooks/useAsync'
import './ProfileLayout.css'

const SECTIONS = [
  { to: '/profile', label: 'My Profile', end: true },
  { to: '/profile/personal', label: 'Personal Info' },
  { to: '/profile/preferences', label: 'Food Preferences' },
  { to: '/profile/notifications', label: 'Notifications' },
  { to: '/profile/security', label: 'Account & Security' },
]

// Sidebar on the left (tabs on mobile) + the chosen section on the right.
// The profile is loaded once here and shared with every section.
function ProfileLayout() {
  const { status, data, error, reload, setData } = useAsync(profileApi.get)

  return (
    <div className="profile-layout">
      <nav className="profile-sidebar" aria-label="Profile sections">
        {SECTIONS.map((section) => (
          <NavLink
            key={section.to}
            to={section.to}
            end={section.end}
            className="profile-sidebar__link"
          >
            {section.label}
          </NavLink>
        ))}
      </nav>

      <div className="profile-content">
        {status === 'loading' && <Spinner label="Loading your profile…" />}
        {status === 'error' && <ErrorMessage message={error} onRetry={reload} />}
        {status === 'ready' && <Outlet context={{ profile: data, setProfile: setData }} />}
      </div>
    </div>
  )
}

export default ProfileLayout