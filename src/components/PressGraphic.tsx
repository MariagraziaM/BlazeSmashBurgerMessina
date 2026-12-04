import { useId } from 'react'

/**
 * Illustrazione vettoriale della pressatura: spatola, patty e piastra.
 * Il markup rappresenta lo stato finale (patty già schiacciato), così
 * l'illustrazione resta leggibile anche senza animazioni.
 */
export function PressGraphic({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '')
  const id = (n: string) => `${n}-${uid}`
  return (
    <svg className={className} viewBox="20 150 560 420" role="img" aria-labelledby={id('press-title')}>
      <title id={id('press-title')}>La spatola schiaccia la carne sulla piastra rovente</title>
      <defs>
        <linearGradient id={id('press-heat')} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ff681f" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff681f" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id('press-meat')} cx="0.5" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#9a4a2a" />
          <stop offset="0.65" stopColor="#6b2d17" />
          <stop offset="1" stopColor="#3b170b" />
        </radialGradient>
      </defs>

      {/* Bagliore della piastra */}
      <rect className="press__glow" x="40" y="455" width="520" height="90" fill={`url(#${id('press-heat')})`} />

      {/* Onde di calore */}
      <g className="press__waves" fill="none" stroke="#ff681f" strokeWidth="3" strokeLinecap="round" opacity="0.8">
        <path d="M110 430c-10-14 10-22 0-36s10-22 0-36" />
        <path d="M150 440c-10-14 10-22 0-36s10-22 0-36" />
        <path d="M450 440c-10-14 10-22 0-36s10-22 0-36" />
        <path d="M490 430c-10-14 10-22 0-36s10-22 0-36" />
      </g>

      {/* Piastra */}
      <rect x="40" y="452" width="520" height="22" fill="#2b2b2b" />
      <rect x="40" y="452" width="520" height="4" fill="#ff681f" />
      <rect x="70" y="474" width="14" height="40" fill="#2b2b2b" />
      <rect x="516" y="474" width="14" height="40" fill="#2b2b2b" />

      {/* Patty: palla → disco (animato in scala dall'origine in basso) */}
      <g className="press__patty">
        <ellipse cx="300" cy="438" rx="150" ry="16" fill={`url(#${id('press-meat')})`} />
        <path
          className="press__crust"
          d="M150 440c20 9 80 14 150 14s130-5 150-14"
          fill="none"
          stroke="#2a0f05"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>

      {/* Spatola */}
      <g className="press__spatula">
        <rect x="170" y="406" width="260" height="14" fill="#f5f0e7" />
        <rect x="170" y="406" width="260" height="4" fill="#ffffff" opacity="0.6" />
        <path d="M402 406 L430 330 L446 336 L420 406 Z" fill="#cfc8bb" />
        <rect x="414" y="196" width="34" height="150" rx="6" fill="#111" stroke="#f5f0e7" strokeWidth="3" transform="rotate(20 431 271)" />
      </g>
    </svg>
  )
}
