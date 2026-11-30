import { useCallback } from 'react'
import ExpirationAlert from '../components/ExpirationAlert'
import FridgeDoor from '../components/FridgeDoor'
import { ErrorMessage, Spinner } from '../components/Feedback'
import { foodApi, profileApi } from '../api/services'
import { useAuth } from '../context/auth-context'
import useAsync from '../hooks/useAsync'
import { summarizeFoods } from '../utils/summary'
import './Dashboard.css'

function Dashboard() {
  const { user } = useAuth()
  const load = useCallback(async () => {
    const [foods, profile] = await Promise.all([
      foodApi.list(user.id),
      // If the profile cannot be read, keep the alert on (the default)
      profileApi.get().catch(() => null),
    ])
    return { foods, showAlert: profile?.notifications?.expirationReminders !== false }
  }, [user.id])
  const { status, data, error, reload } = useAsync(load)

  return (
    <div className="dashboard">
      <h1 className="dashboard__title">Dashboard</h1>

      {status === 'loading' && <Spinner label="Loading your fridge…" />}
      {status === 'error' && <ErrorMessage message={error} onRetry={reload} />}

      {status === 'ready' && (
        <>
          <FridgeDoor summary={summarizeFoods(data.foods)} />
          {data.showAlert && <ExpirationAlert items={data.foods} />}
        </>
      )}
    </div>
  )
}

export default Dashboard