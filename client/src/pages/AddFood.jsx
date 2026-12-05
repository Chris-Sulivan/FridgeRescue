import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import FoodForm from '../components/FoodForm'
import { ErrorMessage, Spinner } from '../components/Feedback'
import { foodApi, lookupApi } from '../api/services'
import { useAuth } from '../context/auth-context'
import useAsync from '../hooks/useAsync'

function AddFood() {
  const { user } = useAuth()
  const navigate = useNavigate()

  // categories + units for the dropdowns, and the current fridge so each shelf shows what's on it
  const load = useCallback(async () => {
    const [categories, units, foods] = await Promise.all([
      lookupApi.categories(user.id),
      lookupApi.units(user.id),
      foodApi.list(user.id),
    ])
    return { categories, units, foods }
  }, [user.id])

  const { status, data, error, reload } = useAsync(load)

  async function handleSubmit(values) {
    await foodApi.create(values, user.id)
    navigate('/fridge')
  }

  if (status === 'loading') return <Spinner label="Loading the form…" />
  if (status === 'error') return <ErrorMessage message={error} onRetry={reload} />

  return (
    <FoodForm
      mode="add"
      categories={data.categories}
      units={data.units}
      existing={data.foods}
      onSubmit={handleSubmit}
    />
  )
}

export default AddFood
