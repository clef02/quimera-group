import { Instagram, Linkedin, Facebook } from "lucide-react"
import { Link } from "react-router"

export const FooterHome = () => {
    const menu = [
        { label: "Servicios", to: "/servicios" },
        { label: "Proyectos", to: "/proyectos" },
        { label: "Nosotros", to: "/nosotros" },
        { label: "Método", to: "/nosotros" },
    ]

    return (
        <footer className="w-full bg-[#050505] pt-16 md:pt-24 px-6 md:px-12 lg:px-16 overflow-hidden">
            {/* Fila principal: info izquierda / menú derecha */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 pb-14 md:pb-20">
                {/* Izquierda - Info contacto */}
                <div className="flex flex-col gap-1 text-white">
                    <span className="title font-bold text-lg">Quimera Group S.A.</span>
                    <span className="text-white/80">Bolivia</span>
                    <a href="mailto:gerencia@groupquimera.com" className="text-white/80 hover:text-[#83C400] transition-colors w-fit">
                        gerencia@groupquimera.com
                    </a>
                </div>

                {/* Derecha - Menú + redes */}
                <div className="flex justify-between md:justify-end gap-8 md:gap-16">
                    <ul className="flex flex-col items-start md:items-end gap-3 title text-white text-2xl tracking-wide uppercase">
                        {menu.map((item, i) => (
                            <li key={i}>
                                <Link to={item.to} className="hover:text-[#83C400] transition-colors">
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <div className="flex flex-col gap-3 h-fit">
                        <a href="https://www.instagram.com/quimera_marketing/" target="_blank" rel="noreferrer" aria-label="Instagram" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-[#83C400] hover:border-[#83C400] hover:text-black transition-all">
                            <Instagram className="w-5 h-5" />
                        </a>
                        <a href="https://www.linkedin.com/company/quimeramarketing/posts/?feedView=all" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-[#83C400] hover:border-[#83C400] hover:text-black transition-all">
                            <Linkedin className="w-5 h-5" />
                        </a>
                        <a href="https://www.facebook.com/Marketing.Quimera/" target="_blank" rel="noreferrer" aria-label="Facebook" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-[#83C400] hover:border-[#83C400] hover:text-black transition-all">
                            <Facebook className="w-5 h-5" />
                        </a>
                    </div>
                </div>
            </div>

            {/* Fila secundaria: links legales */}
            <div className="flex justify-start md:justify-end items-center gap-6 pb-10 md:pb-12 border-t border-white/10 pt-8 md:border-t-0 md:pt-0">
                <div className="flex items-center gap-3 text-white/80 text-sm">
                    <Link to="/contacto" className="hover:text-[#83C400] transition-colors">Contacto</Link>
                    <span className="text-white/30">|</span>
                    <a href="#" className="hover:text-[#83C400] transition-colors">Legales</a>
                    <span className="text-white/30">|</span>
                    <a href="#" className="hover:text-[#83C400] transition-colors">Privacidad</a>
                </div>
            </div>

            {/* Marca gigante cortada por la mitad abajo */}
            <div className="relative leading-[0.8] -mb-[14vw] -mx-6 md:-mx-12 lg:-mx-16">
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
