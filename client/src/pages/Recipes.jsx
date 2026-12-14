import { Link } from 'react-router-dom'
import FoodArt from '../components/FoodArt'
import './Recipes.css'

// Coming soon: AI recipes built from what is in your fridge
function Recipes() {
  return (
    <div className="rc">
      <span className="rc-word" aria-hidden="true">RECIPES</span>

      <span className="rc-float rc-float--butter" aria-hidden="true"><FoodArt kind="butter" size={110} /></span>
      <span className="rc-float rc-float--egg" aria-hidden="true"><FoodArt kind="egg" size={120} /></span>
      <span className="rc-float rc-float--milk" aria-hidden="true"><FoodArt kind="milk" size={120} /></span>

      <section className="rc-note" aria-labelledby="rc-title">
        <div className="rc-rings" aria-hidden="true">
          <span /><span /><span /><span /><span />
        </div>
        <div className="rc-margin" aria-hidden="true" />

        <div className="rc-hand">
          <h1 id="rc-title" className="rc-hand__title">Tonight's rescue</h1>
          <p>✓ butter &amp; eggs (from your fridge)</p>
          <p>✓ milk — 1 day left!</p>
          <p className="rc-hand__muted">+ flour, sugar (optional)</p>
          <p>→ fluffy pancakes for <u>2 people</u>?</p>
          <p className="rc-hand__muted">...</p>
        </div>

        <span className="rc-stamp">COMING SOON</span>

        <p className="rc-ai">
          <svg width="34" height="34" viewBox="0 0 24 24" className="rc-star" aria-hidden="true">
            <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z" fill="#F2D15C" stroke="#1B1B1B" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          AI recipes from what's in your fridge
        </p>
      </section>

      <Link to="/fridge" className="rc-back">Back to My Fridge</Link>
    </div>
  )
}

export default Recipes
