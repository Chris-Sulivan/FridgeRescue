import { useCallback, useEffect, useMemo } from 'react'
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ErrorMessage, Spinner } from '../../components/Feedback'
import FoodArt, { foodKind } from '../../components/FoodArt'
import { useAuth } from '../../context/auth-context'
import { foodApi, profileApi } from '../../api/services'
import useAsync from '../../hooks/useAsync'
import { getDaysLeft } from '../../utils/expiration'
import { summarizeFoods } from '../../utils/summary'
import './Profile.css'

function initialOf(name) {
  return (name || '?').trim().charAt(0).toUpperCase() || '?'
}

function memberSince(createdAt) {
  if (!createdAt) return null
  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}

// Profile page from the canvas: profile card + "Your food" on the left,
// the Settings list (or the open setting) on the right.
function ProfileLayout() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isMain = pathname === '/profile' || pathname === '/profile/'
  // Spotify-style: the profile is all you see; Settings / a setting slides in as a sheet
  const sheetOpen = !isMain || searchParams.get('view') === 'settings'
  const backTo = isMain ? '/profile' : '/profile?view=settings'

  useEffect(() => {
    if (!sheetOpen) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKey(event) {
      if (event.key === 'Escape') navigate('/profile')
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [sheetOpen, navigate])

  const profileState = useAsync(profileApi.get)
  const loadFoods = useCallback(() => foodApi.list(user.id), [user.id])
  const foodState = useAsync(loadFoods)

  const foods = useMemo(() => foodState.data ?? [], [foodState.data])
  const summary = useMemo(() => summarizeFoods(foods), [foods])
  const urgentFirst = useMemo(
    () => [...foods].sort((a, b) => getDaysLeft(a.expirationDate) - getDaysLeft(b.expirationDate)),
    [foods],
  )

  if (profileState.status === 'loading') return <Spinner label="Loading your profile…" />
  if (profileState.status === 'error') {
    return <ErrorMessage message={profileState.error} onRetry={profileState.reload} />
  }

  const profile = profileState.data
  const since = memberSince(profile.createdAt)

  return (
    <div className="pf">
      <section className="pf-cols">
        <div className="pf-left">
          <div className="pf-card pf-me">
            <div className="pf-avatar" aria-hidden="true">{initialOf(profile.name)}</div>
            <h1 className="pf-name">{profile.name}</h1>
            <span className="pf-email">{profile.email}</span>
            {since && <span className="pf-since">Member since {since}</span>}

            <div className="pf-stats" aria-label="Your fridge at a glance">
              <div className="pf-stat">
                <b>{summary.total}</b>
                <span>{summary.total === 1 ? 'item' : 'items'}</span>
              </div>
              <div className="pf-stat pf-stat--soon">
                <b>{summary.expiring}</b>
                <span>expiring soon</span>
              </div>
              <div className="pf-stat pf-stat--expired">
                <b>{summary.expired}</b>
                <span>expired</span>
              </div>
            </div>

            <div className="pf-me__actions">
              <Link to="/profile/personal" className="pf-btn pf-btn--dark">Edit profile</Link>
              <Link to="/profile?view=settings" className="pf-btn">Settings</Link>
            </div>
          </div>

          <div className="pf-card pf-food">
            <div className="pf-food__head">
              <h2>Your food</h2>
              <Link to="/fridge">My Fridge →</Link>
            </div>
            {foodState.status === 'loading' && <p className="pf-muted">Loading…</p>}
            {foodState.status === 'error' && <p className="pf-muted">Could not load your food right now.</p>}
            {foodState.status === 'ready' && foods.length === 0 && (
              <p className="pf-muted">
                Your fridge is empty. <Link to="/foods/new">Add food</Link>
              </p>
            )}
            {foods.length > 0 && (
              <div className="pf-food__grid">
                {urgentFirst.slice(0, 8).map((food) => (
                  <Link key={food.id} to={`/foods/${food.id}/edit`} className="pf-food__item" title={`Edit ${food.name}`}>
                    <FoodArt kind={foodKind(food.name, food.category)} size={56} label={food.name} />
                    <span>{food.name}</span>
                  </Link>
                ))}
              </div>
            )}
            {foods.length > 8 && <p className="pf-muted pf-food__more">+{foods.length - 8} more in My Fridge</p>}
          </div>
        </div>

      </section>

      {sheetOpen && (
        <div className="pf-sheet" role="presentation" onClick={() => navigate('/profile')}>
          <div
            className="pf-sheet__panel"
            role="dialog"
            aria-modal="true"
            aria-label="Settings"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="pf-sheet__top">
              <Link to={backTo} className="pf-round" aria-label="Back" title="Back">←</Link>
              <Link to="/profile" className="pf-round" aria-label="Close" title="Close">✕</Link>
            </div>
            <Outlet
              context={{
                profile,
                setProfile: profileState.setData,
                foods,
                reloadFoods: foodState.reload,
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default ProfileLayout
