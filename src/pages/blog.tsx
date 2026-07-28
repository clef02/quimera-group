import { useEffect, useState } from "react"
import { Link } from "react-router"
import { Navbar } from "../components/nav"
import { FooterHome } from "../components/footerHome"
import { PageMeta } from "../components/PageMeta"
import { CtaButton } from "../components/CtaButton"
import { motion } from "motion/react"
import { ArrowRight, ArrowUpRight, Clock } from "lucide-react"
import { blogPosts } from "../data/blog"
import { fetchPosts, resolveImage, type BlogListItem } from "../lib/blogApi"

const MotionLink = motion.create(Link)

export const BlogPage = () => {
  const [active, setActive] = useState("Todos")
  // Arranca con los posts estáticos (prerender/SEO) y se refresca con la API.
  const [posts, setPosts] = useState<BlogListItem[]>(blogPosts)

  useEffect(() => {
    fetchPosts()
      .then((data) => { if (data?.length) setPosts(data) })
      .catch(() => { /* si el backend no responde, quedan los estáticos */ })
  }, [])

  // Categorías derivadas de los posts (así aparecen las que sume el admin).
  const categories = ["Todos", ...Array.from(new Set(posts.map((p) => p.category)))]
  const featured = posts.find((p) => p.featured)
  const grid =
    active === "Todos"
      ? posts.filter((p) => !p.featured)
      : posts.filter((p) => p.category === active)

  return (
    <>
      <PageMeta
        title="Blog | Quimera Group"
        description="Ideas, tendencias y casos reales sobre marketing, desarrollo web, publicidad y automatización con IA en Bolivia y LATAM."
        path="/blog"
      />
      <Navbar />
      <div className="bg-[#050505] text-white grain relative overflow-clip min-h-screen">

        {/* Glows ambientales verdes */}
        <div className="absolute top-[8%] -left-40 w-144 h-144 bg-[#83C400]/12 rounded-full blur-[180px] pointer-events-none"></div>
        <div className="absolute top-[35%] -right-40 w-160 h-160 bg-[#83C400]/10 rounded-full blur-[200px] pointer-events-none"></div>
        <div className="absolute top-[65%] left-1/4 w-128 h-128 bg-[#83C400]/8 rounded-full blur-[180px] pointer-events-none"></div>
        <div className="absolute top-[88%] -right-32 w-144 h-144 bg-[#83C400]/10 rounded-full blur-[180px] pointer-events-none"></div>

        {/* ========== HEADER ========== */}
        <section className="px-6 md:px-12 lg:px-16 pt-32 md:pt-40 pb-12">
          <motion.div
            className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-12"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <h1 className="title uppercase leading-[0.85] text-white" style={{ fontSize: "clamp(3.5rem, 11vw, 13rem)" }}>
              Blog<span className="text-[#83C400]">.</span>
            </h1>
            <p className="text-white/60 text-sm max-w-xs leading-relaxed md:text-right">
              Ideas, tendencias y casos reales sobre marketing, tecnología y crecimiento en Bolivia y LATAM.
            </p>
          </motion.div>

          {/* Filtros */}
          <motion.div
            className="flex flex-wrap gap-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActive(cat)}
                className={`px-5 py-2 rounded-full text-sm transition-all ${
                  active === cat
                    ? "bg-[#83C400] text-black font-semibold"
                    : "bg-white/5 text-white/70 hover:bg-white/10 border border-white/10"
                }`}
              >
                {cat}
              </button>
            ))}
          </motion.div>
        </section>

        {/* ========== POST DESTACADO (solo en "Todos") ========== */}
        {active === "Todos" && featured && (
          <section className="px-6 md:px-12 lg:px-16 pb-14 md:pb-20">
            <MotionLink
              to={`/blog/${featured.slug}`}
              className="group grid grid-cols-1 lg:grid-cols-2 rounded-3xl border border-white/10 bg-white/2 overflow-hidden hover:border-[#83C400]/40 transition-colors duration-500"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
            >
              {/* Imagen */}
              <div className="relative aspect-16/11 lg:aspect-auto lg:min-h-[26rem] overflow-hidden">
                <img
                  src={resolveImage(featured.image)}
                  alt={featured.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent lg:bg-linear-to-r"></div>
              </div>

              {/* Contenido */}
              <div className="p-8 md:p-12 flex flex-col justify-center gap-5">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-[#83C400] text-[10px] uppercase tracking-widest bg-[#83C400]/10 border border-[#83C400]/30 rounded-full px-3 py-1">
                    {featured.category}
                  </span>
                  <span className="text-white/40 text-xs flex items-center gap-2">
                    <Clock className="w-3 h-3" /> {featured.readTime} · {featured.date}
                  </span>
                </div>

                <h2 className="text-white title uppercase leading-[0.95]" style={{ fontSize: "clamp(1.75rem, 3.2vw, 3rem)" }}>
                  {featured.title}
                </h2>

                <p className="text-white/60 text-base leading-relaxed max-w-lg">{featured.excerpt}</p>

                <CtaButton as='span' size='sm' className='mt-2 w-fit'>
                  Leer más
                </CtaButton>
              </div>
            </MotionLink>
          </section>
        )}

        {/* ========== GRILLA DE ARTÍCULOS ========== */}
        <section className="px-6 md:px-12 lg:px-16 pb-24 md:pb-32">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {grid.map((post, i) => (
              <MotionLink
                key={`${post.slug}-${active}`}
                to={`/blog/${post.slug}`}
                className="group flex flex-col rounded-2xl border border-white/10 bg-white/2 overflow-hidden hover:border-[#83C400]/40 transition-colors duration-500"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: Math.min(i * 0.06, 0.4) }}
              >
                {/* Imagen */}
                <div className="relative aspect-16/10 overflow-hidden">
                  <img
                    src={resolveImage(post.image)}
                    alt={post.title}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent"></div>
                  <span className="absolute top-4 left-4 text-[#83C400] text-[10px] uppercase tracking-widest bg-black/50 backdrop-blur-sm border border-[#83C400]/30 rounded-full px-3 py-1">
                    {post.category}
                  </span>
                  <span className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#83C400] flex items-center justify-center opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
                    <ArrowUpRight className="w-4 h-4 text-black" strokeWidth={2.5} />
                  </span>
                </div>

                {/* Contenido */}
                <div className="p-6 flex flex-col gap-3 flex-1">
                  <span className="text-white/40 text-xs flex items-center gap-2">
                    <Clock className="w-3 h-3" /> {post.readTime} · {post.date}
                  </span>
                  <h3 className="text-white title uppercase leading-tight" style={{ fontSize: "clamp(1.25rem, 1.8vw, 1.6rem)" }}>
                    {post.title}
                  </h3>
                  <p className="text-white/55 text-sm leading-relaxed">{post.excerpt}</p>
                  <span className="mt-auto pt-2 inline-flex items-center gap-2 text-[#83C400] text-sm font-semibold">
                    Leer más
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={2.5} />
                  </span>
                </div>
              </MotionLink>
            ))}
          </div>

          {/* Estado vacío */}
          {grid.length === 0 && (
            <p className="text-white/40 text-center py-20">Pronto vamos a publicar artículos en esta categoría.</p>
          )}
        </section>

        <FooterHome />
      </div>
    </>
  )
}
