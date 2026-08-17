import { Instagram, Linkedin, Facebook, ChevronRight } from "lucide-react"
import { Link } from "react-router"
import { useSiteConfig } from "../lib/siteConfig"
import { BLOG_LINK, FOOTER_LINKS, SERVICE_LINKS, contactChannels, socialLinks } from "../data/navigation"

/** lucide-react no incluye íconos de marca, así que TikTok va como SVG propio. */
const TikTokIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.6-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
)

/** Ícono por red. Los labels salen de socialLinks(), así que la lista es cerrada. */
const socialIcon = (label: string) => {
    const cls = "w-5 h-5"
    if (label === "Instagram") return <Instagram className={cls} />
    if (label === "LinkedIn") return <Linkedin className={cls} />
    if (label === "Facebook") return <Facebook className={cls} />
    return <TikTokIcon className={cls} />
}

export const FooterHome = () => {
    const config = useSiteConfig()
    const channels = contactChannels(config)
    const socials = socialLinks(config)

    return (
        <footer className="w-full bg-[#050505] pt-16 md:pt-24 px-6 md:px-12 lg:px-16 overflow-hidden">
            {/* Fila principal: info / servicios / menú + redes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12 pb-6 md:pb-8">
                {/* Izquierda - Info contacto + blog */}
                <div className="flex flex-col gap-1 text-white">
                    <span className="title font-bold text-lg">{config.companyName}</span>
                    <span className="text-white/80">{config.location}</span>
                    {channels.map((c) => (
                        <a key={c.label} href={c.href} className="text-white/80 hover:text-[#83C400] transition-colors w-fit">
                            {c.display ?? c.label}
                        </a>
                    ))}
                    {/* El blog vive acá y no en el menú de la derecha, que quedó
                        solo con el recorrido comercial. El chevron verde lo
                        separa de las líneas de contacto de arriba: sin él se
                        leería como un dato más de la ficha. */}
                    <Link
                        to={BLOG_LINK.to}
                        className="mt-5 inline-flex items-center gap-2 text-white hover:text-[#83C400] transition-colors text-sm w-fit"
                    >
                        <ChevronRight className="w-4 h-4 text-[#83C400]" />
                        <span className="font-semibold">{BLOG_LINK.label}</span>
                    </Link>
                </div>

                {/* Centro - Servicios */}
                <div className="flex flex-col gap-3">
                    <span className="text-white/40 text-[11px] uppercase tracking-[0.25em]">Servicios</span>
                    <ul className="flex flex-col gap-2">
                        {SERVICE_LINKS.map((item) => (
                            <li key={item.to}>
                                <Link to={item.to} className="text-white/70 hover:text-[#83C400] transition-colors">
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Derecha - Menú + redes */}
                <div className="flex justify-between md:justify-end gap-8 md:gap-16">
                    <ul className="flex flex-col items-start md:items-end gap-3 title text-white text-2xl tracking-wide uppercase">
                        {FOOTER_LINKS.map((item) => (
                            <li key={item.to}>
                                <Link to={item.to} className="hover:text-[#83C400] transition-colors">
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <div className="flex flex-col gap-3 h-fit">
                        {socials.map((s) => (
                            <a
                                key={s.label}
                                href={s.href}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={s.label}
                                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-[#83C400] hover:border-[#83C400] hover:text-black transition-all"
                            >
                                {socialIcon(s.label)}
                            </a>
                        ))}
                    </div>
                </div>
            </div>

            {/* Fila secundaria: copyright.
                Acá había tres links —Contacto, Legales, Privacidad—: los dos
                últimos apuntaban a "#" (esas páginas no existen) y Contacto ya
                está en el menú de arriba. Un link muerto es peor que ninguno,
                sobre todo uno de "Privacidad". Si algún día hay páginas legales
                reales, este es el lugar donde van. */}
            <div className="flex justify-start md:justify-end items-center gap-6 pb-4 md:pb-6 border-t border-white/10 pt-8 md:border-t-0 md:pt-0">
                <span className="text-white/50 text-sm">
                    © {new Date().getFullYear()} {config.companyName}
                </span>
            </div>

            {/* Marca gigante que se derrama contra el borde inferior.
                El margen negativo tira el borde del footer hacia arriba, dentro de
                la palabra, y el overflow-hidden del <footer> recorta lo que sobra —
                así la marca "sangra" contra el borde de abajo, sin espacio debajo.

                pointer-events-none NO es opcional: con `leading-[0.8]` sobre una
                fuente de 30vw, la caja del <h2> queda mucho más alta que las
                letras visibles y se monta sobre los últimos items del menú de
                arriba. Como es espacio vacío no se ve nada, pero se comía los
                clicks —"Contacto" y "Nosotros" parecían no tener link—, y cuántos
                items tapaba dependía del ancho de pantalla, porque 30vw escala. */}
            <div className="relative leading-[0.8] -mb-[13vw] -mx-6 md:-mx-12 lg:-mx-16 pointer-events-none">
                <h2
                    className="text-white title uppercase whitespace-nowrap text-center select-none font-black w-full"
                    style={{ fontSize: '30vw', letterSpacing: '0.02em' }}
                >
                    Quimera
                </h2>
            </div>
        </footer>
    )
}
