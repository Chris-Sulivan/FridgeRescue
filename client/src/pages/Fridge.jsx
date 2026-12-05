import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorMessage, Spinner } from '../components/Feedback'
import FoodArt, { foodKind } from '../components/FoodArt'
import { foodApi } from '../api/services'
import { useAuth } from '../context/auth-context'
import useAsync from '../hooks/useAsync'
import { getDaysLeft, getExpirationLabel, getExpirationStatus } from '../utils/expiration'
import './Fridge.css'

const GROUPS = [
  [1, 'Shelf 1'],
  [2, 'Shelf 2'],
  [3, 'Shelf 3'],
  [null, 'No shelf'],
]

function textOf(value) {
  if (value && typeof value === 'object') return value.name || value.label || ''
  return value || ''
}

function keyOf(food) {
  return food.id ?? food._id
}

function expText(value) {
  const match = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})/)
  return match ? `${match[3]} ${match[2]} ${match[1]}` : ''
}

function shelfOf(food) {
  const shelf = Number(food.shelf)
  return shelf >= 1 && shelf <= 3 ? shelf : null
}

function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

// Popup used for "delete one" and "delete all"
function ConfirmDialog({ title, text, art, busy, error, confirmLabel, onCancel, onConfirm }) {
  const cancelRef = useRef(null)

  useEffect(() => {
    cancelRef.current?.focus()
  }, [])

  return (
    <div className="fridge-overlay" onKeyDown={(event) => event.key === 'Escape' && !busy && onCancel()}>
      <div className="fridge-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        {art}
        <h2 id="dialog-title" className="fr-display fridge-dialog__title">{title}</h2>
        <p className="fridge-dialog__text">{text}</p>
        {error && <p className="fridge-dialog__error" role="alert">{error}</p>}
        <div className="fridge-dialog__actions">
          <button ref={cancelRef} type="button" className="fr-btn fr-btn--ghost" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="fr-btn fridge-btn--danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

function Fridge() {
  const { user } = useAuth()
  const load = useCallback(() => foodApi.list(user.id), [user.id])
  const { status, data, error, reload } = useAsync(load)

  const [cat, setCat] = useState('All')
  const [soonOnly, setSoonOnly] = useState(false)
  const [pending, setPending] = useState(null) // a food item, or 'all'
  const [busy, setBusy] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const foods = useMemo(
    () =>
      (data || [])
        .map((food) => {
          const days = getDaysLeft(food.expirationDate)
          const category = textOf(food.categoryName ?? food.category) || 'Other'
          return {
            ...food,
            days,
            category,
            status: getExpirationStatus(days),
            label: getExpirationLabel(days),
            exp: expText(food.expirationDate),
            unitText: textOf(food.unitName ?? food.unit),
            shelfNo: shelfOf(food),
            kind: foodKind(food.name, category),
          }
        })
        .sort((a, b) => a.days - b.days),
    [data],
  )

  if (status === 'loading') return <Spinner label="Loading your fridge…" />
  if (status === 'error') return <ErrorMessage message={error} onRetry={reload} />

  const soonCount = foods.filter((f) => f.status !== 'green' && f.days >= 0).length
  const expiredCount = foods.filter((f) => f.days < 0).length
  const categories = ['All', ...new Set(foods.map((f) => f.category))]

  const shown = foods.filter(
    (f) => (cat === 'All' || f.category === cat) && (!soonOnly || f.status !== 'green'),
  )
  const groups = GROUPS.map(([shelf, title]) => ({
    title,
    items: shown.filter((f) => f.shelfNo === shelf),
  })).filter((group) => group.items.length > 0)

  function closeDialog() {
    setPending(null)
    setDeleteError('')
  }

  async function confirmDelete() {
    setBusy(true)
    setDeleteError('')
    try {
      const targets = pending === 'all' ? foods : [pending]
      await Promise.all(targets.map((food) => foodApi.remove(keyOf(food))))
      setPending(null)
      setCat('All')
      reload()
    } catch (err) {
      setDeleteError(err?.message || 'Could not delete. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mf-page">
      <section className="fridge-head">
        <div>
          <h1 className="fr-display fridge-head__title">My Fridge</h1>
          <p className="fridge-head__sub">
            {plural(foods.length, 'item')} · {soonCount} expiring soon · {expiredCount} expired
          </p>
          {foods.length > 0 && (
            <button type="button" className="fridge-head__clear" onClick={() => setPending('all')}>
              Delete all
            </button>
          )}
        </div>
        <Link to="/foods/new" className="fr-btn fridge-head__add">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add food
        </Link>
      </section>

      {foods.length > 0 && (
        <div className="fridge-filters" role="group" aria-label="Filter food">
          <span className="fridge-filters__icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2">
              <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12" />
              <circle cx="16" cy="6" r="2" />
              <circle cx="10" cy="12" r="2" />
              <circle cx="18" cy="18" r="2" />
            </svg>
          </span>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={cat === category ? 'fridge-chip is-on' : 'fridge-chip'}
              aria-pressed={cat === category}
              onClick={() => setCat(category)}
            >
              {category}
            </button>
          ))}
          <span className="fridge-filters__divider" aria-hidden="true" />
          <button
            type="button"
            className={soonOnly ? 'fridge-chip fridge-chip--soon is-on' : 'fridge-chip fridge-chip--soon'}
            aria-pressed={soonOnly}
            onClick={() => setSoonOnly((value) => !value)}
          >
            Expiring soon only
          </button>
        </div>
      )}

      <section className="fridge-groups">
        {groups.length === 0 && (
          <div className="fr-card fridge-empty">
            <FoodArt kind="jar" size={110} label="Empty jar" />
            <h2 className="fr-display fridge-empty__title">
              {foods.length ? 'Nothing matches' : 'Your fridge is empty'}
            </h2>
            <p className="fridge-empty__text">
              {foods.length
                ? 'Try another category or turn off "Expiring soon only".'
                : 'Add the food you have at home and we will tell you what to use first.'}
            </p>
            {!foods.length && <Link to="/foods/new" className="fr-btn">Add food</Link>}
          </div>
        )}

        {groups.map((group) => (
          <div key={group.title} className="fr-card fridge-group">
            <div className="fridge-group__head">
              <h2 className="fr-display fridge-group__title">{group.title}</h2>
              <span className="fridge-group__count">{plural(group.items.length, 'item')}</span>
            </div>

            <div className="fridge-shelf" aria-hidden="true">
              {group.items.slice(0, 8).map((food) => (
                <FoodArt key={keyOf(food)} kind={food.kind} size={78} label={food.name} />
              ))}
            </div>

            {group.items.map((food) => (
              <div key={keyOf(food)} className="fridge-row">
                <FoodArt kind={food.kind} size={56} label={food.name} />
                <div className="fridge-row__text">
                  <div className="fridge-row__name">{food.name}</div>
                  <div className="fridge-row__cat">{food.category}</div>
                  <div className={`fridge-row__mini is-${food.status}`}>{food.label}</div>
                </div>
                <span className={`fr-badge fr-badge--${food.status} fridge-hide-sm`}>{food.label}</span>
                <div className="fridge-hide-sm">
                  {food.days < 0 ? <span className="fr-stamp">EXPIRED</span> : <span className="fr-exp">EXP {food.exp}</span>}
                </div>
                <div className="fridge-row__qty fridge-hide-sm">
                  <b>{food.quantity}</b> <span>{food.unitText}</span>
                </div>
                <span className="fridge-row__shelf fridge-hide-sm">
                  {food.shelfNo ? `Shelf ${food.shelfNo}` : 'No shelf'}
                </span>
                <div className="fridge-row__actions">
                  <Link to={`/foods/${keyOf(food)}/edit`} className="fridge-act" aria-label={`Edit ${food.name}`}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                      <path d="M4 20h4L19 9l-4-4L4 16z" />
                    </svg>
                    Edit
                  </Link>
                  <button
                    type="button"
                    className="fridge-act fridge-act--del"
                    aria-label={`Delete ${food.name}`}
                    onClick={() => setPending(food)}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                      <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
                    </svg>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </section>

      <div className="fridge-fab">
        <button type="button" className="fridge-fab__cam" disabled title="Scan with camera — coming soon" aria-label="Add by scanning (coming soon)">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1B1B1B" strokeWidth="2.2" aria-hidden="true">
            <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
        </button>
        <Link to="/foods/new" className="fridge-fab__add" aria-label="Add food manually">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#F2D15C" strokeWidth="3" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </Link>
      </div>

      <div className="fr-gingham" aria-hidden="true" />

      {pending === 'all' && (
        <ConfirmDialog
          title={foods.length === 1 ? 'Delete 1 item?' : `Delete all ${foods.length} items?`}
          text="Your whole fridge will be emptied. This can't be undone."
          art={<FoodArt kind="jar" size={90} label="Empty jar" />}
          busy={busy}
          error={deleteError}
          confirmLabel={foods.length === 1 ? 'Delete it' : 'Delete everything'}
          onCancel={closeDialog}
          onConfirm={confirmDelete}
        />
      )}

      {pending && pending !== 'all' && (
        <ConfirmDialog
          title={`Delete ${pending.name}?`}
          text="It will be removed from your fridge. This can't be undone."
          art={<FoodArt kind={pending.kind} size={90} label={pending.name} />}
          busy={busy}
          error={deleteError}
          confirmLabel="Delete"
          onCancel={closeDialog}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  )
}

export default Fridge
