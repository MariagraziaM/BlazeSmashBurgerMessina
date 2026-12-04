import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'

/** Pre-rendering statico: l'HTML dell'hero è disponibile prima del JavaScript (LCP). */
export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
