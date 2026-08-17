import { Link } from 'react-router'
import './DrawerButton.css'

// Botón CTA con "drawers" que se despliegan al hover y esquinas SVG que se
// expanden (adaptado de Uiverse.io by dexter-st a la paleta Quimera).
// Los drawers repiten info ya presente en el copy cercano → aria-hidden.

type DrawerButtonProps = {
  /** Ruta interna del sitio. Navega con <Link>, sin recargar la página. */
  to: string
  label: string
  topText: string
  bottomText: string
  className?: string
}

const CORNER_PATH =
  'M32,32C14.355,32,0,17.645,0,0h.985c0,17.102,13.913,31.015,31.015,31.015v.985Z'

export function DrawerButton({ to, label, topText, bottomText, className }: DrawerButtonProps) {
  return (
    <div className={`dbtn-container ${className ?? ''}`}>
      <div className='dbtn-drawer dbtn-drawer-top' aria-hidden='true'>{topText}</div>
      <div className='dbtn-drawer dbtn-drawer-bottom' aria-hidden='true'>{bottomText}</div>

      <Link to={to} className='dbtn'>
        <span className='dbtn-text'>{label}</span>
      </Link>

      {[0, 1, 2, 3].map((i) => (
        <svg key={i} className='dbtn-corner' xmlns='http://www.w3.org/2000/svg' viewBox='-1 1 32 32' aria-hidden='true'>
          <path d={CORNER_PATH}></path>
        </svg>
      ))}
    </div>
  )
}
