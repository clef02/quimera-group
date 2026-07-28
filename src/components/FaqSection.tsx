import { motion } from 'motion/react'
import { SERVICE_FAQS, buildFaqPageSchema, type ServiceSlug } from '../data/serviceFaqs'

interface FaqSectionProps {
  slug: ServiceSlug
}

/**
 * Bloque de preguntas frecuentes + su schema FAQPage.
 *
 * Los dos salen del mismo array de serviceFaqs.ts, así que el texto visible y
 * el del schema son idénticos por construcción — que es lo que Google exige
 * para validar un FAQPage.
 */
export const FaqSection = ({ slug }: FaqSectionProps) => {
  const faqs = SERVICE_FAQS[slug]

  // < evita que una respuesta que contenga "</script>" cierre el bloque antes de tiempo.
  const schema = JSON.stringify(buildFaqPageSchema(slug)).replace(/</g, '\\u003c')

  return (
    <section className='px-6 md:px-12 lg:px-16 py-24 md:py-40'>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: schema }} />

      <motion.div
        className='flex flex-col gap-8 mb-16 md:mb-20 max-w-4xl'
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6 }}
      >
        <div className='flex items-center gap-3'>
          <span className='w-2 h-2 rounded-full bg-[#83C400]'></span>
          <span className='text-white/50 text-[11px] tracking-[0.3em] uppercase'>Dudas frecuentes</span>
        </div>
        <h2 className='text-white title uppercase leading-[0.9]' style={{ fontSize: 'clamp(1.75rem, 3.5vw, 4rem)' }}>
          Preguntas frecuentes
        </h2>
      </motion.div>

      <div className='flex flex-col max-w-4xl border-t border-white/10'>
        {faqs.map((faq, i) => (
          <motion.div
            key={faq.question}
            className='flex flex-col gap-4 py-8 md:py-10 border-b border-white/10'
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5, delay: Math.min(i * 0.05, 0.2) }}
          >
            <h3 className='text-white text-lg md:text-2xl font-semibold leading-snug'>{faq.question}</h3>
            <p className='text-white/60 text-base md:text-lg leading-relaxed max-w-3xl'>{faq.answer}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
