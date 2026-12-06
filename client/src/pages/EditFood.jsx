import { useCallback } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import FoodForm from '../components/FoodForm'
import { ErrorMessage, Spinner } from '../components/Feedback'
import { foodApi, lookupApi } from '../api/services'
import { useAuth } from '../context/auth-context'
import useAsync from '../hooks/useAsync'

function EditFood() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { user } = useAuth()

  const load = useCallback(async () => {
    const [categories, units, food, foods] = await Promise.all([
      lookupApi.categories(user.id),
      lookupApi.units(user.id),
      foodApi.get(id),
      foodApi.list(user.id),
    ])
    return { categories, units, food, foods }
  }, [user.id, id])

  const { status, data, error, reload } = useAsync(load)

  async function handleSubmit(values) {
    await foodApi.update(id, values)
    navigate('/fridge')
  }

  if (status === 'loading') return <Spinner label="Loading item…" />

  if (status === 'error') {
    return (
      <div className="fr-card" style={{ maxWidth: 520, margin: '40px auto', padding: 28 }}>
        <ErrorMessage message={error} onRetry={reload} />
        <p><Link to="/fridge">← Back to My Fridge</Link></p>
      </div>
    )
  }

  const { food } = data
  const initial = {
    name: food.name ?? '',
    quantity: food.quantity ?? '',
    unitId: String(food.unitId ?? ''),
    categoryId: String(food.categoryId ?? ''),
    shelf: food.shelf === '' || food.shelf == null ? '' : String(food.shelf),
    expirationDate: String(food.expirationDate ?? '').slice(0, 10),
  }

  return (
    <FoodForm
      key={id}
      mode="edit"
      initial={initial}
      categories={data.categories}
      units={data.units}
      existing={data.foods.filter((item) => String(item.id) !== String(id))}
      onSubmit={handleSubmit}
    />
  )
}

export default EditFood
