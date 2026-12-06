import { useState } from 'react'
import FormField from '../../components/FormField'
import { ErrorMessage, SuccessMessage } from '../../components/Feedback'
import { profileApi } from '../../api/services'
import { useAuth } from '../../context/auth-context'
import { useProfile } from '../../context/profile-context'
import '../../components/FoodForm.css'
import './Section.css'

// Same rules as the server: 2 to 80 characters
function validateName(name) {
  const trimmed = name.trim()
  if (!trimmed) return 'Name is required.'
  if (trimmed.length < 2) return 'Name must be at least 2 characters.'
  if (trimmed.length > 80) return 'Name must be 80 characters or fewer.'
  return ''
}

function PersonalInfo() {
  const { profile, setProfile } = useProfile()
  const { user, updateUser } = useAuth()
  const [name, setName] = useState(profile.name)
  const [nameError, setNameError] = useState('')
  const [apiError, setApiError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  function handleChange(event) {
    setName(event.target.value)
    setNameError('')
    setApiError('')
    setSuccess('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setApiError('')
    const problem = validateName(name)
    setNameError(problem)
    if (problem) return

    setSaving(true)
    try {
      const updated = await profileApi.update({ name: name.trim() })
      setProfile(updated)
      setName(updated.name)
      updateUser({ ...user, name: updated.name })
      setSuccess('Your personal info was updated.')
    } catch (err) {
      setApiError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="psection">
      <h1 className="psection__title">Personal info</h1>
      <p className="psection__lead">This is how you appear in FridgeRescue.</p>
      <SuccessMessage message={success} />
      <ErrorMessage message={apiError} />

      <form className="food-form psection__form" onSubmit={handleSubmit} noValidate>
        <FormField
          label="Full name"
          name="name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={handleChange}
          error={nameError}
        />

        <div className="psection__readonly">
          <span>Email</span>
          <span>{profile.email}</span>
          <p className="psection__hint">Your email is your login, so it cannot be changed here.</p>
        </div>

        <div className="psection__actions">
          <button type="submit" className="button" disabled={saving || name.trim() === profile.name}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default PersonalInfo