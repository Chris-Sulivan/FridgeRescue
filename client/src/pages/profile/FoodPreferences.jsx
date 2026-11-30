import { useCallback, useState } from 'react'
import FormField from '../../components/FormField'
import { ErrorMessage, SuccessMessage } from '../../components/Feedback'
import { lookupApi, profileApi } from '../../api/services'
import { useAuth } from '../../context/auth-context'
import { useProfile } from '../../context/profile-context'
import useAsync from '../../hooks/useAsync'
import '../../components/FoodForm.css'
import './Section.css'

const DIETARY = [
  ['none', 'No restrictions'],
  ['vegetarian', 'Vegetarian'],
  ['vegan', 'Vegan'],
  ['pescatarian', 'Pescatarian'],
  ['gluten-free', 'Gluten-free'],
  ['dairy-free', 'Dairy-free'],
]

const COOKING = [
  ['any', 'No preference'],
  ['quick', 'Quick meals'],
  ['budget', 'Budget-friendly'],
  ['simple', 'Few ingredients'],
]

function FoodPreferences() {
  const { profile, setProfile } = useProfile()
  const { user } = useAuth()
  const saved = profile.preferences
  const [dietary, setDietary] = useState(saved.dietary)
  const [cooking, setCooking] = useState(saved.cooking)
  const [favorites, setFavorites] = useState(saved.favoriteCategories)
  const [apiError, setApiError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  const loadCategories = useCallback(() => lookupApi.categories(user.id), [user.id])
  const { status, data: categories } = useAsync(loadCategories)

  function touch() {
    setSuccess('')
    setApiError('')
  }

  function toggleCategory(name) {
    touch()
    setFavorites((current) =>
      current.includes(name) ? current.filter((c) => c !== name) : [...current, name],
    )
  }

  async function handleSubmit(event) {
    event.preventDefault()
    touch()
    setSaving(true)
    try {
      const updated = await profileApi.savePreferences({
        dietary,
        cooking,
        favoriteCategories: favorites,
      })
      setProfile(updated)
      setSuccess('Your food preferences were saved.')
    } catch (err) {
      setApiError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="psection">
      <h1 className="psection__title">Food preferences</h1>
      <p className="psection__lead">Tell us how you like to eat. We will use this for recipe ideas.</p>
      <SuccessMessage message={success} />
      <ErrorMessage message={apiError} />

      <form className="food-form psection__form" onSubmit={handleSubmit} noValidate>
        <FormField
          as="select"
          label="Dietary preference"
          name="dietary"
          value={dietary}
          onChange={(e) => { touch(); setDietary(e.target.value) }}
        >
          {DIETARY.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </FormField>

        <FormField
          as="select"
          label="Cooking style"
          name="cooking"
          value={cooking}
          onChange={(e) => { touch(); setCooking(e.target.value) }}
        >
          {COOKING.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </FormField>

        <div>
          <p className="psection__label" id="fav-label">Favorite food categories</p>
          {status === 'ready' && (categories ?? []).length > 0 ? (
            <ul className="chips" aria-labelledby="fav-label">
              {categories.map((category) => (
                <li key={category.id ?? category.name}>
                  <button
                    type="button"
                    className="chip"
                    aria-pressed={favorites.includes(category.name)}
                    onClick={() => toggleCategory(category.name)}
                  >
                    {category.name}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="psection__hint">
              {status === 'loading' ? 'Loading categories…' : 'No categories available yet.'}
            </p>
          )}
        </div>

        <div className="psection__actions">
          <button type="submit" className="button" disabled={saving}>
            {saving ? 'Saving…' : 'Save preferences'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default FoodPreferences