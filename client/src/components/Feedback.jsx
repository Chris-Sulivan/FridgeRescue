import { SERVER_DOWN } from '../api/http'
import './Feedback.css'

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="spinner" role="status">
      <span className="spinner__circle" />
      <span>{label}</span>
    </div>
  )
}

export function SuccessMessage({ message }) {
  if (!message) return null

  return (
    <div className="success-message" role="status">
      {message}
    </div>
  )
}

// Full-page "unplugged fridge" shown when the backend can't be reached
export function ServerDown({ onRetry }) {
  return (
    <div className="sd" role="alert">
      <div className="sd-art" aria-hidden="true">
        <svg viewBox="0 0 260 300" width="240" height="277">
          <rect x="40" y="10" width="150" height="250" rx="26" fill="#F7EFDF" stroke="#1B1B1B" strokeWidth="4" />
          <path d="M40 95h150" stroke="#1B1B1B" strokeWidth="4" />
          <rect x="160" y="40" width="9" height="36" rx="4" fill="#1B1B1B" />
          <rect x="160" y="115" width="9" height="60" rx="4" fill="#1B1B1B" />
          <path d="M78 52 q8 -8 16 0 M120 52 q8 -8 16 0" fill="none" stroke="#1B1B1B" strokeWidth="4" strokeLinecap="round" />
          <path d="M98 74 q10 -8 20 0" fill="none" stroke="#1B1B1B" strokeWidth="4" strokeLinecap="round" />
          <text x="196" y="30" className="sd-z">z</text>
          <text x="214" y="12" className="sd-z sd-z--2">z</text>
          <path d="M115 260 C 120 290, 175 290, 200 275 S 240 260, 228 245" fill="none" stroke="#1B1B1B" strokeWidth="4" strokeLinecap="round" />
          <g className="sd-plug">
            <rect x="214" y="226" width="30" height="22" rx="5" fill="#F2D15C" stroke="#1B1B1B" strokeWidth="4" />
            <path d="M222 226v-12 M236 226v-12" stroke="#1B1B1B" strokeWidth="4" strokeLinecap="round" />
          </g>
          <g className="sd-spark" stroke="#C1121F" strokeWidth="3.5" strokeLinecap="round">
            <path d="M229 196v-10 M214 202l-7 -7 M244 202l7 -7" />
          </g>
        </svg>
      </div>
      <h1 className="sd-title">The fridge is unplugged</h1>
      <p className="sd-text">We can't reach the server right now. Your food is safe — try again in a minute.</p>
      {onRetry && (
        <button type="button" className="sd-btn" onClick={onRetry}>Try again</button>
      )}
    </div>
  )
}

export function ErrorMessage({ message, onRetry }) {
  if (!message) return null
  if (message === SERVER_DOWN) return <ServerDown onRetry={onRetry} />

  return (
    <div className="error-message" role="alert">
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="button button--secondary button--small" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}