import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { foodApi } from '../../api/services'
import { useAuth } from '../../context/auth-context'
import { useProfile } from '../../context/profile-context'
import '../Fridge.css'

// The Settings list (right panel of the profile page)
function MyProfile() {
  const { profile, foods, reloadFoods } = useProfile()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [emptyOpen, setEmptyOpen] = useState(false)

  const reminders = profile.notifications?.expirationReminders

  const rows = [
    { to: '/profile/personal', icon: 'A', bg: '#FFE58A', label: 'Personal info', hint: 'Edit your name' },
    { to: '/profile/preferences', icon: 'F', bg: '#DDF2D9', label: 'Food preferences', hint: 'Diet, cooking style, favorites' },
    { to: '/profile/notifications', icon: 'N', bg: '#FFE2C2', label: 'Notifications', hint: reminders ? 'Reminders on' : 'Reminders off' },
    { to: '/profile/security', icon: 'S', bg: '#E3E6F5', label: 'Account & security', hint: 'Change password, delete account' },
  ]

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <section aria-labelledby="settings-title">
      <h2 id="settings-title" className="pf-panel__title">Settings</h2>

      <ul className="pf-set-list">
        {rows.map((row) => (
          <li key={row.to}>
            <Link to={row.to} className="pf-set">
              <span className="pf-set__icon" style={{ background: row.bg }} aria-hidden="true">{row.icon}</span>
              <span className="pf-set__text">
                <span className="pf-set__label">{row.label}</span>
                <span className="pf-set__hint">{row.hint}</span>
              </span>
              <span aria-hidden="true">→</span>
            </Link>
          </li>
        ))}

        <li>
          <button type="button" className="pf-set pf-set--danger" onClick={() => setEmptyOpen(true)}>
            <span className="pf-set__icon" style={{ background: '#FBD5D0' }} aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
              </svg>
            </span>
            <span className="pf-set__text">
              <span className="pf-set__label">Empty fridge</span>
              <span className="pf-set__hint">
                {foods.length === 0 ? 'Nothing to delete' : `Delete all ${foods.length} item${foods.length === 1 ? '' : 's'}`}
              </span>
            </span>
          </button>
        </li>

        <li>
          <button type="button" className="pf-set pf-set--danger" onClick={handleLogout}>
            <span className="pf-set__icon" style={{ background: '#FBD5D0' }} aria-hidden="true">←</span>
            <span className="pf-set__text">
              <span className="pf-set__label">Log out</span>
              <span className="pf-set__hint">See you soon</span>
            </span>
          </button>
        </li>
      </ul>

      {emptyOpen && (
        <EmptyFridgeDialog
          foods={foods}
          onClose={() => setEmptyOpen(false)}
          onEmptied={reloadFoods}
        />
      )}
    </section>
  )
}

// Asks to confirm, then deletes every item in the fridge
function EmptyFridgeDialog({ foods, onClose, onEmptied }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const cancelRef = useRef(null)
  const count = foods.length

  useEffect(() => {
    cancelRef.current?.focus()
  }, [])

  async function emptyIt() {
    setBusy(true)
    setError('')
    try {
      await Promise.all(foods.map((food) => foodApi.remove(food.id ?? food._id)))
      setDone(true)
      onEmptied()
    } catch (err) {
      setError(err?.message || 'Could not empty the fridge. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  let title = count === 1 ? 'Delete 1 item?' : `Delete all ${count} items?`
  let text = "Your whole fridge will be emptied. This can't be undone."
  if (done) {
    title = 'Fridge emptied'
    text = 'All items were removed.'
  } else if (count === 0) {
    title = 'Already empty'
    text = 'There is nothing in your fridge to delete.'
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

export default MyProfile
