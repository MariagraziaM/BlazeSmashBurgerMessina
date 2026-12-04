import { Flame } from 'lucide-react'
import './Ticker.css'

const WORDS = ['Angus Picanha', 'Smashed', 'Let’s Smash', 'Messina', 'Crispy edges']

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="ticker__row" aria-hidden={hidden || undefined}>
      {WORDS.map((w) => (
        <li key={w}>
          <span>{w}</span>
          <Flame aria-hidden="true" />
        </li>
      ))}
    </ul>
  )
}

export function Ticker() {
  return (
    <section className="ticker on-blaze" aria-label="Le parole di Blaze">
      <div className="ticker__track">
        <Row />
        <Row hidden />
        <Row hidden />
        <Row hidden />
      </div>
    </section>
  )
}
