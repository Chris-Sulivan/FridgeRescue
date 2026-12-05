import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import ThemeLogo from './ThemeLogo'
import './Navbar.css'

function Navbar() {
  const { user, isAuthenticated } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const initial = (user?.name || '?').charAt(0).toUpperCase()

  return (
    <header className={menuOpen ? 'navbar navbar--open' : 'navbar'}>
      <Link
        to={isAuthenticated ? '/dashboard' : '/login'}
        className="navbar__brand"
        aria-label="FridgeRescue home"
      >
        <ThemeLogo className="navbar__logo" />
      </Link>

      {isAuthenticated ? (
        <>
          <button
            type="button"
            className="navbar__menu-button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="main-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>

          {/* Clicking any link closes the phone menu */}
          <nav
            id="main-menu"
            className="navbar__links"
            aria-label="Main"
            onClick={() => setMenuOpen(false)}
          >
            <NavLink to="/dashboard" className="navbar__pill">Dashboard</NavLink>
            <NavLink to="/fridge" className="navbar__pill">My Fridge</NavLink>
            <span className="navbar__pill navbar__pill--soon">
              Recipes <span className="navbar__tag">soon</span>
            </span>
            <NavLink
              to="/profile"
              className="navbar__pill navbar__avatar"
              aria-label="My Profile"
              title="My Profile"
            >
              <span className="navbar__avatar-initial" aria-hidden="true">{initial}</span>
              <span className="navbar__avatar-label">My Profile</span>
            </NavLink>
          </nav>
        </>
      ) : (
        <div className="navbar__account">
          <NavLink to="/login">Login</NavLink>
          <NavLink to="/register">Register</NavLink>
        </div>
      )}
    </header>
  )
}

export default Navbar
