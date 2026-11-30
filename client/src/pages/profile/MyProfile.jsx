import { useCallback, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ErrorMessage, Spinner } from '../../components/Feedback'
import { foodApi } from '../../api/services'
import { useAuth } from '../../context/auth-context'
import { useProfile } from '../../context/profile-context'
import useAsync from '../../hooks/useAsync'
import { getDaysLeft, getExpirationLabel, getExpirationStatus } from '../../utils/expiration'
import { summarizeFoods } from '../../utils/summary'
import { formatDate } from '../../utils/format'
import './MyProfile.css'

function initialOf(name) {
  return (name || '?').trim().charAt(0).toUpperCase()
}

// One square in the grid: color = fresh / expiring / expired, tap to edit the item
function FoodTile({ food }) {
  const daysLeft = getDaysLeft(food.expirationDate)
  const status = getExpirationStatus(daysLeft)

  return (
    <Link
      to={`/foods/${food.id}/edit`}
      className={`profile-tile profile-tile--${status}`}
      aria-label={`${food.name}, ${getExpirationLabel(daysLeft)}. Edit`}
    >
      <span className="profile-tile__name">{food.name}</span>
      <span className="profile-tile__meta">{food.category}</span>
      <span className="profile-tile__status">{getExpirationLabel(daysLeft)}</span>
    </Link>
  )
}

function MyProfile() {
  const { profile } = useProfile()
  const { user } = useAuth()

  // The food list is optional here: if it fails, still show the profile header
  const loadFoods = useCallback(() => foodApi.list(user.id), [user.id])
  const { status, data: foods } = useAsync(loadFoods)

  const list = useMemo(() => foods ?? [], [foods])
  const summary = useMemo(() => summarizeFoods(list), [list])
  // Most urgent first, same as My Fridge
  const sortedFoods = useMemo(
    () => [...list].sort((a, b) => getDaysLeft(a.expirationDate) - getDaysLeft(b.expirationDate)),
    [list],
  )

  const joined = profile.createdAt ? formatDate(String(profile.createdAt).slice(0, 10)) : null

  return (
    <div className="ig">
      <header className="ig__header">
        <div className="ig__avatar-ring">
          <div className="ig__avatar" aria-hidden="true">{initialOf(profile.name)}</div>
        </div>

        <div className="ig__info">
          <div className="ig__top">
            <h1 className="ig__name">{profile.name}</h1>
            <span className="ig__badge">Active account</span>
            <Link to="/profile/personal" className="button button--secondary button--small">
              Edit profile
            </Link>
          </div>

          <ul className="ig__stats" aria-label="Your fridge at a glance">
            <li><strong>{summary.total}</strong> {summary.total === 1 ? 'item' : 'items'}</li>
            <li><strong>{summary.expiring}</strong> expiring soon</li>
            <li><strong>{summary.expired}</strong> expired</li>
          </ul>

          <p className="ig__bio">
            <span>{profile.email}</span>
            {joined && <span>Member since {joined}</span>}
          </p>
        </div>
      </header>

      <div className="ig__tabs">
        <span className="ig__tab">
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="currentColor">
            <path d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z" />
          </svg>
          My food
        </span>
      </div>

      {status === 'loading' && <Spinner label="Loading your food…" />}
      {status === 'error' && <ErrorMessage message="Could not load your food items right now." />}

      {status === 'ready' && sortedFoods.length === 0 && (
        <div className="ig__empty">
          <h2>No food yet</h2>
          <p>Add your first item to see it here.</p>
          <Link to="/foods/new" className="button">+ Add food</Link>
        </div>
      )}

      {sortedFoods.length > 0 && (
        <div className="ig__grid">
          {sortedFoods.map((food) => (
            <FoodTile key={food.id} food={food} />
          ))}
        </div>
      )}
    </div>
  )
}

export default MyProfile