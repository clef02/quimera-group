import type { MouseEventHandler, ReactNode } from 'react'
import { Link } from 'react-router'
import './CtaButton.css'

// CTA genérico del sitio (adaptado de Uiverse.io by R1SH4BH81 a la paleta
// Quimera): cuerpo negro que invierte a blanco en hover, circulito verde con
// flecha que rota. Renderiza <Link>, <a>, <button> o <span> según props.
// `as='span'` es para cuando el botón vive dentro de otro link (ej: card del
// blog) y no puede ser un elemento interactivo anidado.

type CtaButtonProps = {
  children: ReactNode
  href?: string
  to?: string
  as?: 'span'
  type?: 'button' | 'submit'
  disabled?: boolean
  target?: string
  rel?: string
  /** 'upright' (↗) para links externos / nueva pestaña; 'right' (→) para el resto */
  arrow?: 'right' | 'upright'
  size?: 'md' | 'sm'
  /** 'light' para fondos claros: el hover invierte a negro en vez de a blanco */
  tone?: 'dark' | 'light'
  className?: string
  onClick?: MouseEventHandler<HTMLElement>
}

export function CtaButton({
  children,
  href,
  to,
  as,
  type = 'button',
  disabled,
  target,
  rel,
  arrow = 'right',
  size = 'md',
  tone = 'dark',
  className,
  onClick,
}: CtaButtonProps) {
  const cls = [
    'cbtn',
    arrow === 'upright' ? 'cbtn-up' : '',
    size === 'sm' ? 'cbtn-sm' : '',
    tone === 'light' ? 'cbtn-on-light' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      {children}
      <span className='cbtn-icon' aria-hidden='true'>
        <svg height='24' width='24' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'>
          <path d='M0 0h24v24H0z' fill='none'></path>
          <path
            d='M16.172 11l-5.364-5.364 1.414-1.414L20 12l-7.778 7.778-1.414-1.414L16.172 13H4v-2z'
            fill='currentColor'
          ></path>
        </svg>
      </span>
    </>
  )

  if (as === 'span') {
    return <span className={cls}>{content}</span>
  }
  if (to) {
    return (
      <Link to={to} className={cls} onClick={onClick}>
        {content}
      </Link>
    )
  }
  if (href) {
    return (
      <a href={href} target={target} rel={rel} className={cls} onClick={onClick}>
        {content}
      </a>
    )
  }
  return (
    <button type={type} disabled={disabled} className={cls} onClick={onClick}>
      {content}
    </button>
  )
}
