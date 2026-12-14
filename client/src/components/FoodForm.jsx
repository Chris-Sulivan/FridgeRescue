import { useState } from 'react'
import { Link } from 'react-router-dom'
import FoodArt, { foodKind } from './FoodArt'
import { getDaysLeft, getExpirationLabel, getExpirationStatus } from '../utils/expiration'
import './FoodForm.css'

// eslint-disable-next-line react-refresh/only-export-components
export function optionId(option) {
  return String(option?.id ?? option?._id ?? '')
}

// eslint-disable-next-line react-refresh/only-export-components
export function optionName(option) {
  return option?.name || option?.label || option?.symbol || ''
}

const EMPTY = { name: '', quantity: '', unitId: '', categoryId: '', shelf: '', expirationDate: '' }

function validate(values) {
  return {
    name: String(values.name).trim() ? '' : 'Please enter a food name.',
    quantity: Number(values.quantity) > 0 ? '' : 'Quantity must be greater than 0.',
    unitId: values.unitId ? '' : 'Please choose a unit.',
    categoryId: values.categoryId ? '' : 'Please choose a category.',
    expirationDate: values.expirationDate ? '' : 'Please pick an expiration date.',
  }
}

const MAX_ON_BOARD = 6

// existing: foods already in the fridge (the item being edited is left out by the page)
function FoodForm({ mode = 'add', initial, categories = [], units = [], existing = [], onSubmit }) {
  const [values, setValues] = useState({ ...EMPTY, ...initial })
  const [tried, setTried] = useState(false)
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  const editing = mode === 'edit'
  const errors = validate(values)
  const valid = Object.values(errors).every((message) => !message)
  const shown = (field) => (tried ? errors[field] : '')

  const categoryName = optionName(categories.find((c) => optionId(c) === String(values.categoryId)))
  const kind = foodKind(values.name, categoryName)

  let preview = null
  if (values.expirationDate) {
    const days = getDaysLeft(values.expirationDate)
    preview = { status: getExpirationStatus(days), label: getExpirationLabel(days) }
  }

  function set(field) {
    return (event) => setValues((current) => ({ ...current, [field]: event.target.value }))
  }

  function pickShelf(number) {
    setValues((current) => ({ ...current, shelf: current.shelf === String(number) ? '' : String(number) }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setTried(true)
    setServerError('')
    if (!valid) return
    setSaving(true)
    try {
      await onSubmit({ ...values, name: String(values.name).trim(), quantity: Number(values.quantity) })
    } catch (err) {
      setServerError(err?.message || 'Could not save. Please try again.')
      setSaving(false)
    }
  }

  return (
    <section className="ff">
      <Link to="/fridge" className="ff-back">← My Fridge</Link>
      <h1 className="fr-display ff-title">{editing ? `Edit ${values.name || 'food'}` : 'Add food'}</h1>
      <p className="ff-sub">
        {editing
          ? 'Change anything and save — your counts update everywhere.'
          : 'Pick a shelf and watch it land. Fill in the details below.'}
      </p>

      <form className="fr-card ff-card" onSubmit={handleSubmit} noValidate>
        {serverError && <p className="ff-banner" role="alert">{serverError}</p>}

        <div className="ff-shelves">
          {[1, 2, 3].map((number) => {
            const picked = values.shelf === String(number)
            const onShelf = existing.filter((food) => Number(food.shelf) === number)
            const extra = onShelf.length - MAX_ON_BOARD
            return (
              <button key={number} type="button" className={picked ? 'ff-shelf is-picked' : 'ff-shelf'} aria-pressed={picked} onClick={() => pickShelf(number)}>
                <span className="ff-shelf__label">
                  Shelf {number}
                  <small className="ff-shelf__count">
                    {onShelf.length === 0 ? 'Empty' : `${onShelf.length} item${onShelf.length === 1 ? '' : 's'}`}
                  </small>
                </span>
                <span className="ff-shelf__board">
                  {onShelf.slice(0, MAX_ON_BOARD).map((food) => (
                    <span key={food.id ?? food._id} className="ff-old" title={food.name}>
                      <FoodArt kind={foodKind(food.name, food.category)} size={54} label={food.name} />
                    </span>
                  ))}
                  {extra > 0 && <span className="ff-more">+{extra}</span>}
                  {picked && (
                    <span className="ff-land" key={kind}>
                      <FoodArt kind={kind} size={84} label={values.name || 'Food'} />
                    </span>
                  )}
                </span>
              </button>
            )
          })}
          {!values.shelf && <p className="ff-note">No shelf picked — it will be listed under "No shelf". Shelf is optional.</p>}
        </div>

        <div className="ff-fields">
          <label className="ff-field">
            Food name
            <input className="ff-input" type="text" placeholder="e.g. Milk" value={values.name} onChange={set('name')} />
            <span className="ff-error">{shown('name')}</span>
          </label>
          <label className="ff-field">
            Quantity
            <input className="ff-input" type="number" min="0" step="any" placeholder="0" value={values.quantity} onChange={set('quantity')} />
            <span className="ff-error">{shown('quantity')}</span>
          </label>
          <label className="ff-field">
            Unit
            <select className="ff-input" value={values.unitId} onChange={set('unitId')}>
              <option value="">Choose</option>
              {units.map((unit) => <option key={optionId(unit)} value={optionId(unit)}>{optionName(unit)}</option>)}
            </select>
            <span className="ff-error">{shown('unitId')}</span>
          </label>
          <label className="ff-field">
            Category
            <select className="ff-input" value={values.categoryId} onChange={set('categoryId')}>
              <option value="">Choose</option>
              {categories.map((category) => <option key={optionId(category)} value={optionId(category)}>{optionName(category)}</option>)}
            </select>
            <span className="ff-error">{shown('categoryId')}</span>
          </label>
          <label className="ff-field">
            <span>Shelf <small>optional</small></span>
            <select className="ff-input" value={values.shelf} onChange={set('shelf')}>
              <option value="">None</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
            </select>
            <span className="ff-error" />
          </label>
          <label className="ff-field">
            Expiration date
            <input className="ff-input" type="date" value={values.expirationDate} onChange={set('expirationDate')} />
            <span className="ff-error">{shown('expirationDate')}</span>
          </label>
        </div>

        <div className="ff-foot">
          <div className="ff-preview" aria-live="polite">
            {preview && <>It will show as <span className={`fr-badge fr-badge--${preview.status}`}>{preview.label}</span></>}
          </div>
          <div className="ff-actions">
            <Link to="/fridge" className="fr-btn fr-btn--ghost">Cancel</Link>
            <button type="submit" className="fr-btn ff-save" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Save to fridge'}
            </button>
          </div>
        </div>
      </form>
    </section>
  )
}

export default FoodForm
