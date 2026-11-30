import { useState } from 'react'
import Switch from '../../components/Switch'
import { ErrorMessage, SuccessMessage } from '../../components/Feedback'
import { profileApi } from '../../api/services'
import { useProfile } from '../../context/profile-context'
import './Section.css'

function Notifications() {
  const { profile, setProfile } = useProfile()
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState('')
  const [success, setSuccess] = useState('')
  const enabled = profile.notifications.expirationReminders

  // Saved as soon as the switch is flipped
  async function handleToggle(next) {
    setApiError('')
    setSuccess('')
    setSaving(true)
    try {
      const updated = await profileApi.saveNotifications({ expirationReminders: next })
      setProfile(updated)
      setSuccess(next ? 'Expiration alerts are on.' : 'Expiration alerts are off.')
    } catch (err) {
      setApiError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="psection">
      <h1 className="psection__title">Notifications</h1>
      <p className="psection__lead">Choose what FridgeRescue tells you about.</p>
      <SuccessMessage message={success} />
      <ErrorMessage message={apiError} />

      <div>
        <div className="setting-row">
          <div className="setting-row__text">
            <span className="setting-row__title" id="alerts-label">Expiration alerts</span>
            <span className="setting-row__desc">
              Show the warning on your Dashboard when food is about to expire.
            </span>
          </div>
          <Switch checked={enabled} onChange={handleToggle} labelledBy="alerts-label" disabled={saving} />
        </div>

        <div className="setting-row">
          <div className="setting-row__text">
            <span className="setting-row__title" id="summary-label">Daily fridge summary</span>
            <span className="setting-row__desc">A short email each morning. Coming soon.</span>
          </div>
          <Switch checked={false} onChange={() => {}} labelledBy="summary-label" disabled />
        </div>
      </div>
    </section>
  )
}

export default Notifications