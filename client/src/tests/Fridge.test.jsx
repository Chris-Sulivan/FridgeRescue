import { screen } from '@testing-library/react'
import Fridge from '../pages/Fridge'
import { foodApi } from '../api/services'
import { renderWithAuth } from './renderWithAuth'

// Mock the API layer (like jest.mock('axios') in the slides): no real server is called
vi.mock('../api/services', () => ({
  foodApi: { list: vi.fn(), remove: vi.fn() },
}))

function dayFromToday(offset) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const dummyFoods = [
  { id: '1', name: 'Milk', category: 'Dairy', quantity: 1, unit: 'L', shelf: 1, expirationDate: dayFromToday(2) },
  { id: '2', name: 'Fish', category: 'Seafood', quantity: 1, unit: 'pcs', shelf: '', expirationDate: dayFromToday(20) },
  { id: '3', name: 'Yogurt', category: 'Dairy', quantity: 2, unit: 'pcs', shelf: 2, expirationDate: dayFromToday(-1) },
]

describe('My Fridge page (mocked API)', () => {
  test('lists the user\'s food grouped by shelf with the right counts', async () => {
    foodApi.list.mockResolvedValue(dummyFoods)
    renderWithAuth(<Fridge />, { user: { id: 'u1', name: 'Lorena' } })

    expect(await screen.findByText('Milk')).toBeInTheDocument()
    expect(screen.getByText('Fish')).toBeInTheDocument()
    expect(screen.getByText('Yogurt')).toBeInTheDocument()
    expect(screen.getByText('3 items · 1 expiring soon · 1 expired')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'No shelf' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Shelf 1' })).toBeInTheDocument()
    expect(foodApi.list).toHaveBeenCalledWith('u1')
  })

  test('shows the empty state when the fridge has no food', async () => {
    foodApi.list.mockResolvedValue([])
    renderWithAuth(<Fridge />, { user: { id: 'u1', name: 'Lorena' } })

    expect(await screen.findByText('Your fridge is empty')).toBeInTheDocument()
  })
})
