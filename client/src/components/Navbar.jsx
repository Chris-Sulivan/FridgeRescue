import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import ThemeLogo from './ThemeLogo'
import '../styles/theme.css'
import './Navbar.css'

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  )
}

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const initial = (user?.name || '?').charAt(0).toUpperCase()

  function handleSignOut() {
    setMenuOpen(false)
    logout()
    navigate('/login')
  }

  return (
    <header className={menuOpen ? 'fr-nav is-open' : 'fr-nav'}>
      <Link to={isAuthenticated ? '/dashboard' : '/'} className="fr-nav__brand" aria-label="FridgeRescue home">
        <ThemeLogo className="fr-nav__logo" />
      </Link>

      {isAuthenticated ? (
        <>
          <nav id="main-menu" className="fr-nav__links" aria-label="Main" onClick={() => setMenuOpen(false)}>
            <NavLink to="/dashboard" className="fr-pill">Dashboard<Arrow /></NavLink>
            <NavLink to="/fridge" className="fr-pill">My Fridge<Arrow /></NavLink>
            <NavLink to="/recipes" className="fr-pill fr-pill--soon">Recipes · soon</NavLink>
            <NavLink to="/profile" className="fr-pill">My Profile<Arrow /></NavLink>
            <button type="button" className="fr-pill fr-pill--out" onClick={handleSignOut}>Sign out</button>
          </nav>

          <NavLink to="/profile" className="fr-nav__avatar" aria-label="My Profile" title="My Profile">
            {initial}
          </NavLink>

          <button
            type="button"
            className="fr-nav__menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="main-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </>
      ) : (
        <nav className="fr-nav__links fr-nav__links--guest" aria-label="Account">
          <NavLink to="/login" className="fr-pill">Log in<Arrow /></NavLink>
          <NavLink to="/register" className="fr-pill">Register<Arrow /></NavLink>
        </nav>
      )}
    </header>
  )
}

export default Navbar
