import { useState } from 'react'
import FoodArt from './FoodArt'
import './AuthLayout.css'

// Split screen used by Log in and Register: food art on the left, the form card on the right.
// word = the giant background word, hero = the big food in the middle.
function AuthLayout({ word, hero, slogan, title, subtitle, children }) {
  return (
    <div className="au-page">
      <div className="au-art" aria-hidden="true">
        <span className="au-word">{word}</span>
        <span className="au-hero"><FoodArt kind={hero} size={220} /></span>
        <span className="au-float au-float--a"><FoodArt kind="strawberry" size={90} /></span>
        <span className="au-float au-float--b"><FoodArt kind={hero === 'milk' ? 'egg' : 'milk'} size={96} /></span>
        <span className="au-float au-float--c"><FoodArt kind="butter" size={90} /></span>
        <span className="au-float au-float--d"><FoodArt kind="leaf" size={170} /></span>
        <p className="au-slogan">{slogan}</p>
        <div className="au-gingham" />
      </div>

      <div className="au-side">
        <div className="au-card">
          <div className="au-card__bar" aria-hidden="true">
            <span className="au-dot au-dot--red" />
            <span className="au-dot au-dot--yellow" />
            <span className="au-dot au-dot--green" />
            <span className="au-card__url" />
          </div>
          <div className="au-card__body">
            <div className="au-avatar" aria-hidden="true">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#1B1B1B" strokeWidth="2.2">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c1-4 4.5-6 8-6s7 2 8 6" />
              </svg>
            </div>
            <h1 className="au-title">{title}</h1>
            <p className="au-sub">{subtitle}</p>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

// One labelled input. type="password" gets an eye button to show/hide it.
export function AuthField({ label, name, type = 'text', error, hint, ...props }) {
  const id = `au-${name}`
  return (
    <div className="au-field">
      <label htmlFor={id}>{label}</label>
      {type === 'password' ? (
        <PasswordInput id={id} name={name} error={error} {...props} />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          className={error ? 'au-input is-bad' : 'au-input'}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : undefined}
          {...props}
        />
      )}
      {hint}
      <span id={`${id}-err`} className="au-err">{error}</span>
    </div>
  )
}

function PasswordInput({ id, name, error, ...props }) {
  const [shown, setShown] = useState(false)
  return (
    <div className="au-pw">
      <input
        id={id}
        name={name}
        type={shown ? 'text' : 'password'}
        className={error ? 'au-input is-bad' : 'au-input'}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-err` : undefined}
        {...props}
      />
      <button
        type="button"
        className="au-eye"
        onClick={() => setShown((value) => !value)}
        aria-label={shown ? 'Hide password' : 'Show password'}
        aria-pressed={shown}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
          {shown && <path d="M3 3l18 18" />}
        </svg>
      </button>
    </div>
  )
}

export default AuthLayout
