import { Link } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import './NotFound.css'

// 404: an empty fridge whose door keeps swinging, with a flickering light
function NotFound() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="nf">
      <span className="nf-word" aria-hidden="true">404</span>

      <div className="nf-fridge" aria-hidden="true">
        <div className="nf-body">
          <div className="nf-light" />
          <div className="nf-shelf nf-shelf--1" />
          <div className="nf-shelf nf-shelf--2" />
          <span className="nf-crickets">*crickets*</span>
        </div>
        <div className="nf-door">
          <span className="nf-handle" />
        </div>
      </div>

      <div className="nf-text">
        <h1 className="nf-title">Page not found</h1>
        <p className="nf-sub">This shelf is empty — the page you're looking for isn't in the fridge.</p>
        <div className="nf-actions">
          <Link to={isAuthenticated ? '/dashboard' : '/login'} className="nf-btn nf-btn--dark">
            {isAuthenticated ? 'Go to Dashboard' : 'Go to Log in'}
          </Link>
          {isAuthenticated ? (
            <Link to="/fridge" className="nf-btn">My Fridge</Link>
          ) : (
            <Link to="/register" className="nf-btn">Create an account</Link>
          )}
        </div>
      </div>
    </div>
  )
}

export default NotFound
