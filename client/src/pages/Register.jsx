import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthLayout, { AuthField } from '../components/AuthLayout'
import { useAuth } from '../context/auth-context'

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/
const MIN_PASSWORD = 8

// Same rules as the server (authController.js) so users get the message before sending
function validate({ name, email, password, confirmPassword }) {
  const errors = {}

  if (!name.trim()) errors.name = 'Name is required.'
  else if (name.trim().length < 2) errors.name = 'Name must be at least 2 characters.'

  if (!email.trim()) errors.email = 'Email is required.'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address.'

  if (!password) errors.password = 'Password is required.'
  else if (password.length < MIN_PASSWORD) errors.password = `Use at least ${MIN_PASSWORD} characters.`

  if (!confirmPassword) errors.confirmPassword = 'Please confirm your password.'
  else if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.'

  return errors
}

function Register() {
  const { register, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [values, setValues] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    // Clear this field's error as soon as the user edits it
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setApiError('')

    const foundErrors = validate(values)
    setErrors(foundErrors)
    if (Object.keys(foundErrors).length > 0) return

    setSubmitting(true)
    try {
      await register({ name: values.name.trim(), email: values.email.trim(), password: values.password })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setApiError(err.message)
      setSubmitting(false)
    }
  }

  const longEnough = values.password.length >= MIN_PASSWORD
  const passwordHint = !errors.password && (
    <span className={longEnough ? 'au-hint is-ok' : 'au-hint'}>
      {longEnough ? '✓ ' : ''}At least {MIN_PASSWORD} characters
    </span>
  )

  return (
    <AuthLayout
      word="EGGS"
      hero="egg"
      slogan="Every egg deserves a rescue."
      title="Join the rescue"
      subtitle="Create your account — it takes a minute."
    >
      <form onSubmit={handleSubmit} noValidate style={{ display: 'contents' }}>
        {apiError && <p className="au-alert" role="alert">{apiError}</p>}

        <AuthField label="Name" name="name" type="text" autoComplete="name" placeholder="Your name" value={values.name} onChange={handleChange} error={errors.name} />
        <AuthField label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={values.email} onChange={handleChange} error={errors.email} />

        <div className="au-pair">
          <AuthField
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="8+ characters"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
            hint={passwordHint}
          />
          <AuthField
            label="Confirm password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat it"
            value={values.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
          />
        </div>

        <button type="submit" className="au-submit" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="au-foot">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  )
}

export default Register
