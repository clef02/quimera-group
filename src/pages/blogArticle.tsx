import { useEffect, useState } from "react"
import { useParams, Link } from "react-router"
import { Navbar } from "../components/nav"
import { FooterHome } from "../components/footerHome"
import { PageMeta } from "../components/PageMeta"
import { NotFoundPage } from "./notFound"
import { ArticleBody } from "../components/ArticleBody"
import { CtaButton } from "../components/CtaButton"
import { extractHeadings } from "../utils/markdown"
import { scrollToEl } from "../animations/lenis"
import { motion } from "motion/react"
import {
  ArrowLeft, ArrowUpRight, Clock,
  MessageCircle, Mail, Facebook, Linkedin, Link2, Check, Loader2,
} from "lucide-react"
import { getPost, blogPosts, type BlogPost } from "../data/blog"
import { fetchPost, fetchPosts, resolveImage, type BlogListItem } from "../lib/blogApi"

const SITE_URL = (
  (import.meta.env.VITE_SITE_URL as string | undefined) ?? "https://groupquimera.com.bo"
).replace(/\/$/, "")

export const BlogArticlePage = () => {
  const { slug } = useParams()
  // key por slug: remonta la vista al cambiar de artículo, reseteando el
  // estado desde el post estático sin setState sincrónico dentro del effect.
  return <ArticleView key={slug ?? "_"} slug={slug} />
}

const ArticleView = ({ slug }: { slug?: string }) => {
  // Arranca con el post estático (prerender/SEO) y se refresca desde la API.
  const [post, setPost] = useState<BlogPost | null>(() => (slug ? getPost(slug) ?? null : null))
  const [missing, setMissing] = useState(!slug)
  const [related, setRelated] = useState<BlogListItem[]>(
    () => blogPosts.filter((p) => p.slug !== slug).slice(0, 2),
  )
  const [activeId, setActiveId] = useState("")
  const [copied, setCopied] = useState(false)

  const headings = post ? extractHeadings(post.body) : []

  // Trae el artículo (y los relacionados) de la API al montar.
  useEffect(() => {
    // El reset del scroll lo hace el Layout para todas las rutas (con Lenis
    // sincronizado). Acá había un window.scrollTo({ top: 0 }) que además dejaba
    // a Lenis desfasado.
    if (!slug) return

    let alive = true
    const seed = getPost(slug) ?? null

    fetchPost(slug)
      .then((p) => { if (alive) setPost(p) })
      .catch(() => { if (alive && !seed) setMissing(true) })

    fetchPosts()
      .then((list) => {
        if (alive && list?.length) setRelated(list.filter((p) => p.slug !== slug).slice(0, 2))
      })
      .catch(() => {})

    return () => { alive = false }
  }, [slug])

  // Scroll-spy: resalta en el índice la sección visible. Se re-observa cuando
  // llega el contenido (los headings recién existen en el DOM con el post).
  useEffect(() => {
    if (!headings.length) return
    const els = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null)
    if (!els.length) return

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveId(e.target.id)
        })
      },
      { rootMargin: "-100px 0px -70% 0px", threshold: 0 },
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [post]) // eslint-disable-line react-hooks/exhaustive-deps

  // Slug inexistente (ni estático ni en la API) → 404.
  if (missing) return <NotFoundPage />

  // Post nuevo (no prerenderizado) todavía cargando desde la API.
  if (!post) {
    return (
      <>
        <Navbar />
        <div className="bg-[#050505] min-h-screen flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#83C400]" />
        </div>
      </>
    )
  }

  const url = `${SITE_URL}/blog/${post.slug}`
  const resolvedImg = resolveImage(post.image)
  const absImage = resolvedImg.startsWith("http") ? resolvedImg : `${SITE_URL}${resolvedImg}`

  const faqSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: post.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  }).replace(/</g, "\\u003c")

  const articleSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.metaDescription,
    image: absImage,
    datePublished: post.isoDate,
    dateModified: post.isoDate,
    inLanguage: "es-BO",
    author: { "@type": "Organization", name: "Quimera Group" },
    publisher: { "@type": "Organization", name: "Quimera Group" },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
  }).replace(/</g, "\\u003c")

  const share = [
    { icon: MessageCircle, label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}` },
    { icon: Facebook, label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { icon: Linkedin, label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
  ]

  const copyLink = () => {
    navigator.clipboard?.writeText(url).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    }).catch(() => {})
  }

  return (
    <>
      <PageMeta title={post.titleTag} description={post.metaDescription} path={`/blog/${post.slug}`} image={resolveImage(post.image)} />
      <Navbar />
      <div className="bg-[#050505] text-white grain relative overflow-clip">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqSchema }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: articleSchema }} />

        {/* Glows ambientales verdes */}
        <div className="absolute top-[6%] -left-40 w-144 h-144 bg-[#83C400]/12 rounded-full blur-[180px] pointer-events-none"></div>
        <div className="absolute top-[45%] -right-40 w-160 h-160 bg-[#83C400]/8 rounded-full blur-[200px] pointer-events-none"></div>
        <div className="absolute top-[85%] -left-32 w-136 h-136 bg-[#83C400]/9 rounded-full blur-[170px] pointer-events-none"></div>

        <article className="px-6 md:px-12 lg:px-16 pt-32 md:pt-40 pb-16">
          <div className="max-w-7xl mx-auto">
            {/* Volver */}
            <Link to="/blog" className="inline-flex items-center gap-2 text-white/50 hover:text-[#83C400] transition-colors text-sm">
              <ArrowLeft className="w-4 h-4" strokeWidth={2} />
              Volver al blog
            </Link>

            {/* Encabezado centrado */}
            <motion.div
              className="max-w-3xl mx-auto text-center flex flex-col items-center gap-5 mt-10 mb-12"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="text-[#83C400] text-[10px] uppercase tracking-widest bg-[#83C400]/10 border border-[#83C400]/30 rounded-full px-3 py-1">
                {post.category}
              </span>
              <h1 className="text-white title uppercase leading-[0.95]" style={{ fontSize: "clamp(2rem, 4.5vw, 4rem)" }}>
                {post.title}
              </h1>
              <span className="text-white/40 text-xs flex items-center gap-2">
                <Clock className="w-3 h-3" /> {post.readTime} · {post.date}
              </span>
            </motion.div>

            {/* Banner ancho */}
            <motion.div
              className="relative aspect-16/7 rounded-3xl overflow-hidden ring-1 ring-white/10 mb-12 md:mb-16"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
            >
              <img src={resolveImage(post.image)} alt={post.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-linear-to-t from-black/30 to-transparent"></div>
            </motion.div>

            {/* Cuerpo: índice sticky + contenido */}
            <div className="grid grid-cols-1 lg:grid-cols-[16rem_1fr] gap-10 lg:gap-16">
              {/* Sidebar */}
              <aside className="hidden lg:block lg:sticky lg:top-28 self-start">
                <nav className="flex flex-col border-l border-white/10">
                  {headings.map((h) => (
                    <a
                      key={h.id}
                      href={`#${h.id}`}
                      onClick={(e) => { e.preventDefault(); scrollToEl(`#${h.id}`, -100) }}
                      className={`-ml-px border-l-2 pl-4 py-2 text-sm leading-snug transition-colors ${
                        activeId === h.id
                          ? "border-[#83C400] text-white"
                          : "border-transparent text-white/45 hover:text-white/80"
                      }`}
                    >
                      {h.text}
                    </a>
                  ))}
                </nav>

                {/* Compartir */}
                <div className="mt-10">
                  <span className="text-white/40 text-[11px] uppercase tracking-[0.25em]">Compartir</span>
                  <div className="flex items-center gap-2 mt-3">
                    {share.map((s) => {
                      const Icon = s.icon
                      return (
                        <a
                          key={s.label}
                          href={s.href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Compartir en ${s.label}`}
                          className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/70 hover:bg-[#83C400] hover:border-[#83C400] hover:text-black transition-all"
                        >
                          <Icon className="w-4 h-4" />
                        </a>
                      )
                    })}
                    <button
                      type="button"
                      onClick={copyLink}
                      aria-label="Copiar enlace"
                      className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/70 hover:bg-[#83C400] hover:border-[#83C400] hover:text-black transition-all"
                    >
                      {copied ? <Check className="w-4 h-4 text-[#83C400]" /> : <Link2 className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </aside>

              {/* Contenido */}
              <div className="min-w-0">
                {/* Cápsula-respuesta */}
                <div className="relative rounded-2xl border border-[#83C400]/30 bg-[#83C400]/5 p-6 md:p-8 mb-10">
                  <span className="text-[#83C400] text-[10px] uppercase tracking-[0.3em]">En resumen</span>
                  <p className="text-white/85 text-base md:text-lg leading-relaxed mt-3">{post.lead}</p>
                </div>

                {/* Cuerpo */}
                <ArticleBody markdown={post.body} />

                {/* Preguntas frecuentes */}
                <section className="mt-16">
                  <div className="flex items-center gap-3 mb-8">
                    <span className="w-2 h-2 rounded-full bg-[#83C400]"></span>
                    <span className="text-white/50 text-[11px] tracking-[0.3em] uppercase">Preguntas frecuentes</span>
                  </div>
                  <div className="flex flex-col border-t border-white/10">
                    {post.faqs.map((faq) => (
                      <div key={faq.q} className="flex flex-col gap-3 py-7 border-b border-white/10">
                        <h3 className="text-white text-lg md:text-xl font-semibold leading-snug">{faq.q}</h3>
                        <p className="text-white/60 text-base leading-relaxed">{faq.a}</p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* CTA */}
                <section className="mt-16">
                  <div
                    className="relative rounded-3xl border border-white/10 overflow-hidden p-8 md:p-12 flex flex-col gap-6"
                    style={{ background: "linear-gradient(135deg, #0a1205 0%, #050505 60%)" }}
                  >
                    <div className="absolute -top-32 -right-32 w-96 h-96 bg-[#83C400]/20 rounded-full blur-[120px] pointer-events-none"></div>
                    <div className="relative flex flex-col gap-4">
                      <h2 className="text-white title uppercase leading-[0.95]" style={{ fontSize: "clamp(1.5rem, 3vw, 2.5rem)" }}>
                        Da el siguiente paso con Quimera Group
                      </h2>
                      <p className="text-white/60 text-base leading-relaxed max-w-2xl">{post.cta}</p>
                    </div>
                    <div className="relative flex flex-wrap gap-3">
                      <CtaButton to="/contacto" size='sm'>
                        Conversemos
                      </CtaButton>
                      <a
                        href="https://wa.me/59177314890"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 border border-white/15 hover:border-[#83C400]/40 text-white/80 hover:text-white rounded-full py-3 px-5 transition-colors text-sm"
                      >
                        <MessageCircle className="w-4 h-4 text-[#83C400]" /> WhatsApp
                      </a>
                      <a
                        href="mailto:hola@groupquimera.com"
                        className="inline-flex items-center gap-2 border border-white/15 hover:border-[#83C400]/40 text-white/80 hover:text-white rounded-full py-3 px-5 transition-colors text-sm"
                      >
                        <Mail className="w-4 h-4 text-[#83C400]" /> Email
                      </a>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            {/* Artículos relacionados */}
            {related.length > 0 && (
              <section className="mt-20">
                <div className="flex items-center gap-3 mb-8">
                  <span className="w-2 h-2 rounded-full bg-[#83C400]"></span>
                  <span className="text-white/50 text-[11px] tracking-[0.3em] uppercase">Seguí leyendo</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {related.map((p) => (
                    <Link
                      key={p.slug}
                      to={`/blog/${p.slug}`}
                      className="group flex flex-col rounded-2xl border border-white/10 bg-white/2 overflow-hidden hover:border-[#83C400]/40 transition-colors duration-500"
                    >
                      <div className="relative aspect-16/10 overflow-hidden">
                        <img
                          src={resolveImage(p.image)}
                          alt={p.title}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <span className="absolute top-3 left-3 text-[#83C400] text-[10px] uppercase tracking-widest bg-black/50 backdrop-blur-sm border border-[#83C400]/30 rounded-full px-3 py-1">
                          {p.category}
                        </span>
                        <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#83C400] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                          <ArrowUpRight className="w-4 h-4 text-black" strokeWidth={2.5} />
                        </span>
                      </div>
                      <div className="p-5 flex flex-col gap-2">
                        <h3 className="text-white title uppercase leading-tight" style={{ fontSize: "clamp(1.1rem, 1.6vw, 1.4rem)" }}>
                          {p.title}
                        </h3>
                        <span className="text-white/40 text-xs flex items-center gap-2">
                          <Clock className="w-3 h-3" /> {p.readTime}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        </article>

        <FooterHome />
      </div>
    </>
  )
}
