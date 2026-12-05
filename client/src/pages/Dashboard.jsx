import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorMessage, Spinner } from '../components/Feedback'
import FoodArt, { foodKind } from '../components/FoodArt'
import { foodApi } from '../api/services'
import { useAuth } from '../context/auth-context'
import useAsync from '../hooks/useAsync'
import { getDaysLeft, getExpirationLabel, getExpirationStatus } from '../utils/expiration'
import './Dashboard.css'

// The four areas inside the fridge (positions in px inside the main compartment)
const ZONES = [
  { id: 1, name: 'Shelf 1', top: 10, h: 140, size: 80 },
  { id: 2, name: 'Shelf 2', top: 158, h: 140, size: 80 },
  { id: 3, name: 'Shelf 3', top: 306, h: 120, size: 72 },
  { id: 4, name: 'Drawer', top: 434, h: 80, size: 54 },
]
const PER_ZONE = 4
const ZOOM = 1.75

function textOf(value) {
  if (value && typeof value === 'object') return value.name || value.label || ''
  return value || ''
}

function keyOf(food) {
  return food.id ?? food._id
}

// "2026-12-05..." -> "05 12 2026"
function expText(value) {
  const match = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})/)
  return match ? `${match[3]} ${match[2]} ${match[1]}` : ''
}

function zoneOf(food) {
  const shelf = Number(food.shelf)
  return shelf >= 1 && shelf <= 3 ? shelf : 4
}

function stickyText(food) {
  if (!food) return 'all fresh :)'
  const name = food.name.toLowerCase()
  if (food.days < 0) return `${name}!! check it`
  if (food.days === 0) return `${name}!! use today`
  if (food.days === 1) return `${name}!! use tmrw`
  return `${name} — use soon`
}

function FoodRow({ food, artSize, wide }) {
  return (
    <div className={wide ? 'dash-row dash-row--wide' : 'dash-row'}>
      <FoodArt kind={food.kind} size={artSize} label={food.name} />
      <div className="dash-row__text">
        <Link to={`/foods/${keyOf(food)}/edit`} className="dash-row__name">{food.name}</Link>
        {wide ? (
          <div className="dash-row__sub">
            {food.cat} · {food.shelf ? `Shelf ${food.shelf}` : 'Drawer'}
          </div>
        ) : (
          <div className={`dash-row__label is-${food.status}`}>{food.label}</div>
        )}
      </div>
      {wide && <span className={`fr-badge fr-badge--${food.status}`}>{food.label}</span>}
      <div>
        {food.days < 0 ? <span className="fr-stamp">EXPIRED</span> : <span className="fr-exp">EXP {food.exp}</span>}
      </div>
      <div className="dash-row__qty">
        <b>{food.quantity}</b>
        <span>{food.unitText}</span>
      </div>
    </div>
  )
}

function Dashboard() {
  const { user } = useAuth()
  const load = useCallback(() => foodApi.list(user.id), [user.id])
  const { status, data, error, reload } = useAsync(load)

  const [open, setOpen] = useState(false)
  const [shelf, setShelf] = useState(0)

  const foods = useMemo(
    () =>
      (data || [])
        .map((food) => {
          const days = getDaysLeft(food.expirationDate)
          const cat = textOf(food.categoryName ?? food.category) || 'Other'
          return {
            ...food,
            days,
            cat,
            status: getExpirationStatus(days),
            label: getExpirationLabel(days),
            exp: expText(food.expirationDate),
            unitText: textOf(food.unitName ?? food.unit),
            kind: foodKind(food.name, cat),
          }
        })
        .sort((a, b) => a.days - b.days),
    [data],
  )

  if (status === 'loading') return <Spinner label="Loading your fridge…" />
  if (status === 'error') return <ErrorMessage message={error} onRetry={reload} />

  const counts = {
    total: foods.length,
    fresh: foods.filter((f) => f.status === 'green').length,
    soon: foods.filter((f) => f.status !== 'green' && f.days >= 0).length,
    expired: foods.filter((f) => f.days < 0).length,
  }
  const useFirst = foods.filter((f) => f.status !== 'green')
  const hero = useFirst.find((f) => f.days >= 0) || useFirst[0]
  const firstName = (user?.name || '').split(' ')[0]

  const zones = ZONES.map((zone) => {
    const items = foods.filter((f) => zoneOf(f) === zone.id)
    const urgent = items.filter((f) => f.status !== 'green').length
    return {
      ...zone,
      items,
      chip: `${zone.name} · ${items.length} ${items.length === 1 ? 'item' : 'items'}`,
      sub: items.length
        ? `${items.length} ${items.length === 1 ? 'item' : 'items'}${urgent ? ` · ${urgent} need attention` : ' · all fresh'}`
        : 'Empty',
    }
  })
  const active = zones.find((z) => z.id === shelf)
  const zoomTf = active
    ? `translate(-310px, ${Math.round(270 - (200 + active.top + active.h / 2) * ZOOM)}px) scale(${ZOOM})`
    : 'none'

  function goTo(id) {
    setOpen(true)
    setShelf(((id - 1 + ZONES.length) % ZONES.length) + 1)
  }

  let hintTitle = 'Open your fridge'
  let hintText = 'Tap the fridge — the doors swing open and the light comes on.'
  if (open && active) {
    hintTitle = active.name
    hintText = 'Use the arrows to move between shelves, or go back to the whole fridge.'
  } else if (open && foods.length === 0) {
    hintTitle = 'Your fridge is empty'
    hintText = 'Add your first item and it will show up on a shelf.'
  } else if (open) {
    hintTitle = 'Tap a shelf'
    hintText = 'Pick any shelf or the drawer to zoom in.'
  }

  return (
    <div className="dash">
      {counts.expired > 0 && (
        <Link to="/fridge" className="dash-alert" role="alert">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M12 3l10 18H2z" />
            <path d="M12 10v5M12 18v.5" />
          </svg>
          {counts.expired === 1 ? '1 item has expired' : `${counts.expired} items have expired`} — check before you cook.
          <span className="dash-alert__link">Review in My Fridge →</span>
        </Link>
      )}

      <header className="dash-head">
        <p className="dash-head__hi">Hi {firstName || 'there'},</p>
        <h1 className="fr-display dash-head__title">
          Rescue the {hero ? hero.name.toLowerCase() : 'food'} before it&apos;s too late.
        </h1>
      </header>

      <div className="dash-stage-wrap">
        <section className="dash-stage" aria-label="Your fridge">
          <div className="dash-word" aria-hidden="true" style={{ opacity: active ? 0.2 : 1 }}>
            {hero ? hero.name.toUpperCase() : 'FOOD'}
          </div>

          <p className="dash-sr">
            {counts.total} items: {counts.fresh} fresh, {counts.soon} expiring soon, {counts.expired} expired.
          </p>

          <div className="dash-scale">
            <div className="dash-fridge" style={{ transform: zoomTf }}>
              <div className="dash-fridge__shadow" aria-hidden="true" />
              <div className="dash-fridge__body">
                <div className="dash-freezer" aria-hidden="true">
                  <div className="dash-freezer__tray" />
                  <div className="dash-freezer__box">FROZEN</div>
                </div>

                <div className="dash-main">
                  {open && <div className="dash-light" aria-hidden="true" />}
                  {zones.map((zone) => (
                    <button
                      key={zone.id}
                      type="button"
                      className={shelf === zone.id ? 'dash-zone is-active' : 'dash-zone'}
                      style={{ top: zone.top, height: zone.h, borderRadius: zone.id === 4 ? '12px 12px 30px 30px' : 6 }}
                      aria-label={`Zoom into ${zone.chip}`}
                      tabIndex={open ? 0 : -1}
                      onClick={() => goTo(zone.id)}
                    >
                      <span className="dash-zone__chip">{zone.chip}</span>
                      {open &&
                        zone.items.slice(0, PER_ZONE).map((food, index) => (
                          <span key={keyOf(food)} className="dash-pop" style={{ animationDelay: `${0.6 + index * 0.12}s` }}>
                            <FoodArt kind={food.kind} size={zone.size} label={food.name} />
                          </span>
                        ))}
                      {open && zone.items.length > PER_ZONE && (
                        <span className="dash-zone__more">+{zone.items.length - PER_ZONE}</span>
                      )}
                      {zone.id === 4 && zone.items.length === 0 && <span className="dash-zone__drawer">DRAWER</span>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="dash-doors" aria-hidden="true">
                <div className="dash-door dash-door--freezer" style={{ transform: `rotateY(${open ? '-108deg' : '0deg'})` }}>
                  <div className="dash-face dash-face--front">
                    <div className="dash-magnets">
                      <span className="dash-magnet">
                        <b>{counts.total}</b>Items
                      </span>
                      <span className="dash-magnet dash-magnet--green">
                        <b>{counts.fresh}</b>Fresh
                      </span>
                      <span className="dash-magnet dash-magnet--yellow">
                        <b>{counts.soon}</b>Expiring
                      </span>
                      <span className="dash-magnet dash-magnet--red">
                        <b>{counts.expired}</b>Expired
                      </span>
                    </div>
                    <div className="dash-handle dash-handle--wide" />
                  </div>
                  <div className="dash-face dash-face--back" />
                </div>

                <div className="dash-door dash-door--left" style={{ transform: `rotateY(${open ? '-112deg' : '0deg'})` }}>
                  <div className="dash-face dash-face--front">
                    <div className="dash-handle dash-handle--right" />
                    <div className="dash-note">{stickyText(hero)}</div>
                    <div className="dash-door__gingham dash-door__gingham--left" />
                  </div>
                  <div className="dash-face dash-face--back">
                    <div className="dash-bin" style={{ top: 150 }} />
                    <div className="dash-bin" style={{ top: 330 }} />
                  </div>
                </div>

                <div className="dash-door dash-door--right" style={{ transform: `rotateY(${open ? '112deg' : '0deg'})` }}>
                  <div className="dash-face dash-face--front">
                    <div className="dash-handle dash-handle--left" />
                    <div className="dash-door__dot" />
                    <div className="dash-door__gingham dash-door__gingham--right" />
                  </div>
                  <div className="dash-face dash-face--back">
                    <div className="dash-bin" style={{ top: 150 }} />
                    <div className="dash-bin" style={{ top: 330 }} />
                  </div>
                </div>
              </div>

              {!open && (
                <>
                  <button type="button" className="dash-open" aria-label="Open the fridge" onClick={() => setOpen(true)} />
                  <div className="dash-tap" aria-hidden="true">
                    <span>tap here</span>
                    <svg width="70" height="70" viewBox="0 0 24 24" fill="#FFFDF7" stroke="#1B1B1B" strokeWidth="1.5" strokeLinejoin="round">
                      <path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10l.5-1a1.5 1.5 0 0 1 2.7.8l.3-.3a1.5 1.5 0 0 1 2.5 1.1V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3.4 14a1.5 1.5 0 0 1 2.3-1.9L9 15z" />
                    </svg>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        <div className="dash-hint">
          <div className="dash-hint__title">{hintTitle}</div>
          <div className="dash-hint__text">{hintText}</div>
          {open && foods.length === 0 && (
            <Link to="/foods/new" className="fr-btn dash-hint__btn">+ Add food</Link>
          )}
        </div>

        {open && !active && (
          <button type="button" className="fr-btn fr-btn--ghost dash-close" onClick={() => { setOpen(false); setShelf(0) }}>
            Close the fridge
          </button>
        )}

        {active && (
          <aside className="dash-panel" aria-label={`${active.name} details`}>
            <div className="dash-panel__top">
              <button type="button" className="fr-btn fr-btn--ghost" onClick={() => setShelf(0)}>← Whole fridge</button>
              <div className="dash-panel__arrows">
                <button type="button" className="fr-btn fr-btn--ghost" aria-label="Previous shelf" onClick={() => goTo(active.id - 1)}>↑</button>
                <button type="button" className="fr-btn fr-btn--ghost" aria-label="Next shelf" onClick={() => goTo(active.id + 1)}>↓</button>
              </div>
            </div>

            <h2 className="fr-display dash-panel__title">{active.name}</h2>
            <p className="dash-panel__sub">{active.sub}</p>

            <div className="dash-panel__shelf">
              {active.items.slice(0, 5).map((food) => (
                <FoodArt key={keyOf(food)} kind={food.kind} size={80} label={food.name} />
              ))}
            </div>

            {active.items.map((food) => (
              <FoodRow key={keyOf(food)} food={food} artSize={54} />
            ))}

            {active.items.length === 0 && <div className="dash-panel__empty">Nothing here yet.</div>}

            <div className="dash-panel__actions">
              <Link to="/foods/new" className="fr-btn">Add food</Link>
              <Link to="/fridge" className="fr-btn fr-btn--ghost">Open in My Fridge</Link>
            </div>
          </aside>
        )}
      </div>

      <section className="fr-card dash-use">
        <div className="dash-use__head">
          <div>
            <h2 className="fr-display dash-use__title">Use first</h2>
            <p className="dash-use__sub">Expiring soon or expired, most urgent at the top.</p>
          </div>
          <Link to="/fridge" className="dash-use__link">Open My Fridge →</Link>
        </div>
        {useFirst.length === 0 ? (
          <p className="dash-use__none">Nothing is expiring soon. Nice work!</p>
        ) : (
          useFirst.map((food) => <FoodRow key={keyOf(food)} food={food} artSize={58} wide />)
        )}
      </section>

      <div className="fr-gingham" aria-hidden="true" />
    </div>
  )
}

export default Dashboard
