import { fireEvent, render, screen } from '@testing-library/react'
import { ErrorMessage } from '../components/Feedback'
import { SERVER_DOWN } from '../api/http'

describe('Error messages', () => {
  test('a normal error shows its text', () => {
    render(<ErrorMessage message="Food item not found" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Food item not found')
  })

  test('server down shows the unplugged fridge and Try again works', () => {
    const onRetry = vi.fn()
    render(<ErrorMessage message={SERVER_DOWN} onRetry={onRetry} />)

    expect(screen.getByText('The fridge is unplugged')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
