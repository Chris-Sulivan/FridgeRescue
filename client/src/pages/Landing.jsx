import { Link } from 'react-router-dom'
import FoodArt, { foodKind } from '../components/FoodArt'
import sampleFoods from '../data/sampleFoods'
import { getDaysLeft, getExpirationLabel, getExpirationStatus } from '../utils/expiration'
import './Landing.css'

const STEPS = [
  ['1', 'Add your food', 'Name, quantity, category, shelf and expiration date.', 'milk'],
  ['2', 'See what expires', 'Green, yellow and red tags tell you what to use first.', 'strawberry'],
  ['3', 'Rescue it', 'Cook it, share it or freeze it before it goes to waste.', 'egg'],
]

// Public home page: what FridgeRescue is, a sample fridge, and the way in (Sign up / Log in)
function Landing() {
  const foods = sampleFoods
    .map((food) => {
      const days = getDaysLeft(food.expirationDate)
      return { ...food, days, status: getExpirationStatus(days), label: getExpirationLabel(days) }
    })
    .sort((a, b) => a.days - b.days)

  return (
    <div className="ld">
      <section className="ld-hero">
        <span className="ld-word" aria-hidden="true">FRESH</span>
        <div className="ld-hero__text">
          <p className="ld-kicker">FridgeRescue · stop wasting food · now live</p>
          <h1 className="ld-title">Rescue your food before it's too late.</h1>
          <p className="ld-sub">
            Keep track of everything in your fridge, see what expires first, and waste less.
          </p>
          <div className="ld-actions">
            <Link to="/register" className="ld-btn ld-btn--dark">Sign up — it's free</Link>
            <Link to="/login" className="ld-btn">Log in</Link>
          </div>
        </div>
        <div className="ld-hero__art" aria-hidden="true">
          <span className="ld-float ld-float--a"><FoodArt kind="milk" size={150} /></span>
          <span className="ld-float ld-float--b"><FoodArt kind="strawberry" size={110} /></span>
          <span className="ld-float ld-float--c"><FoodArt kind="egg" size={120} /></span>
          <span className="ld-float ld-float--d"><FoodArt kind="butter" size={100} /></span>
        </div>
      </section>

      <section className="ld-card" aria-labelledby="ld-sample">
        <div className="ld-card__head">
          <h2 id="ld-sample" className="ld-h2">A fridge in FridgeRescue</h2>
          <span className="ld-note">Sample items · sign up to add your own</span>
        </div>
        <ul className="ld-list">
          {foods.map((food) => (
            <li key={food.id} className="ld-row" data-testid="sample-food">
              <FoodArt kind={foodKind(food.name, food.category)} size={52} label={food.name} />
              <div className="ld-row__text">
                <b>{food.name}</b>
                <span>{food.category} · {food.quantity} {food.unit} · Shelf {food.shelf}</span>
              </div>
              <span className={`fr-badge fr-badge--${food.status}`}>{food.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="ld-steps" aria-label="How it works">
        {STEPS.map(([n, title, text, kind]) => (
          <div key={n} className="ld-step">
            <FoodArt kind={kind} size={64} />
            <span className="ld-step__n">{n}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>

      <div className="fr-gingham ld-gingham" aria-hidden="true" />
    </div>
  )
}

export default Landing
