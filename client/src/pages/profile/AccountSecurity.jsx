import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import FormField from '../../components/FormField'
import { ErrorMessage, SuccessMessage } from '../../components/Feedback'
import { profileApi } from '../../api/services'
import { useAuth } from '../../context/auth-context'
import '../../components/FoodForm.css'
import './Section.css'

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' }

function validate(values) {
  const errors = {}
  if (!values.currentPassword) errors.currentPassword = 'Enter your current password.'
  if (values.newPassword.length < 8) errors.newPassword = 'New password must be at least 8 characters.'
  else if (values.newPassword === values.currentPassword) {
    errors.newPassword = 'New password must be different from the current one.'
  }
  if (values.confirmPassword !== values.newPassword) errors.confirmPassword = 'Passwords do not match.'
  return errors
}

function AccountSecurity() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((e) => ({ ...e, [name]: '' }))
    setApiError('')
    setSuccess('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setApiError('')
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSaving(true)
    try {
      await profileApi.changePassword(values)
      setValues(EMPTY)
      setSuccess('Your password was changed.')
    } catch (err) {
      setApiError(err.message)
    } finally {
      setSaving(false)
    }
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <section className="psection">
      <h1 className="psection__title">Account &amp; security</h1>
      <SuccessMessage message={success} />
      <ErrorMessage message={apiError} />

      <form className="food-form psection__form" onSubmit={handleSubmit} noValidate>
        <h2 className="psection__label">Change password</h2>
        <FormField
          label="Current password"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          value={values.currentPassword}
          onChange={handleChange}
          error={errors.currentPassword}
        />
        <FormField
          label="New password"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          value={values.newPassword}
          onChange={handleChange}
          error={errors.newPassword}
        />
        <FormField
          label="Confirm new password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />
        <div className="psection__actions">
          <button type="submit" className="button" disabled={saving}>
            {saving ? 'Saving…' : 'Change password'}
          </button>
        </div>
      </form>

      <div>
        <h2 className="psection__label">Your data</h2>
        <p className="psection__hint">
          We only store your name, email, food items and the preferences on these pages.
          Your password is stored as a one-way hash, never in plain text.
        </p>
      </div>

      <div className="psection__actions">
        <button type="button" className="button button--secondary" onClick={handleLogout}>
          Log out
        </button>
      </div>
    </section>
  )
}

export default AccountSecurity