import { fireEvent, screen } from '@testing-library/react'
import Login from '../pages/Login'
import { renderWithAuth } from './renderWithAuth'

describe('Log in page', () => {
  test('shows a message under each empty field and does not call the API', () => {
    const { auth } = renderWithAuth(<Login />, { route: '/login' })

    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByText('Email is required.')).toBeInTheDocument()
    expect(screen.getByText('Password is required.')).toBeInTheDocument()
    expect(auth.login).not.toHaveBeenCalled()
  })

  test('rejects an email without @', () => {
    renderWithAuth(<Login />, { route: '/login' })

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'lorena.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
  })

  test('the eye button shows and hides the password', () => {
    renderWithAuth(<Login />, { route: '/login' })
    const password = screen.getByLabelText('Password')

    expect(password).toHaveAttribute('type', 'password')
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(password).toHaveAttribute('type', 'text')
    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(password).toHaveAttribute('type', 'password')
  })

  test('sends the email and password when the form is valid', () => {
    const { auth } = renderWithAuth(<Login />, { route: '/login', auth: { login: vi.fn(() => new Promise(() => {})) } })

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'lorena@test.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'fridge1234' } })
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(auth.login).toHaveBeenCalledWith({ email: 'lorena@test.com', password: 'fridge1234' })
  })
})
