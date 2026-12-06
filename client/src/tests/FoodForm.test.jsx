import { fireEvent, screen, waitFor } from '@testing-library/react'
import FoodForm from '../components/FoodForm'
import { renderWithAuth } from './renderWithAuth'

const categories = [{ id: 'c1', name: 'Dairy' }, { id: 'c2', name: 'Fruits' }]
const units = [{ id: 'u1', name: 'L' }, { id: 'u2', name: 'pcs' }]

function fill(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

describe('Add food form', () => {
  test('quantity 0 is rejected and nothing is saved', () => {
    const onSubmit = vi.fn()
    renderWithAuth(<FoodForm categories={categories} units={units} onSubmit={onSubmit} />)

    fill('Food name', 'Milk')
    fill('Quantity', '0')
    fireEvent.click(screen.getByRole('button', { name: 'Save to fridge' }))

    expect(screen.getByText('Quantity must be greater than 0.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('saves a complete item with the picked shelf', async () => {
    const onSubmit = vi.fn(() => Promise.resolve())
    renderWithAuth(<FoodForm categories={categories} units={units} onSubmit={onSubmit} />)

    fill('Food name', '  Milk ')
    fill('Quantity', '2')
    fill('Unit', 'u1')
    fill('Category', 'c1')
    fill('Expiration date', '2030-01-15')
    fireEvent.click(screen.getByRole('button', { name: /Shelf 2/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Save to fridge' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Milk', quantity: 2, unitId: 'u1', categoryId: 'c1', shelf: '2', expirationDate: '2030-01-15' }),
    )
  })

  test('shows the foods already on each shelf', () => {
    const existing = [
      { id: 'a', name: 'Milk', category: 'Dairy', shelf: 1 },
      { id: 'b', name: 'Yogurt', category: 'Dairy', shelf: 1 },
    ]
    renderWithAuth(<FoodForm categories={categories} units={units} existing={existing} onSubmit={vi.fn()} />)

    expect(screen.getByText('2 items')).toBeInTheDocument()
    expect(screen.getAllByText('Empty')).toHaveLength(2)
  })
})
