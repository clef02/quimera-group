/**
 * Preguntas frecuentes de las 6 páginas de servicio (Sprint SEO #1).
 *
 * FUENTE ÚNICA DE VERDAD. El bloque visible de la página y el schema FAQPage
 * salen de este mismo array — por eso no pueden divergir.
 *
 * Google exige que cada pregunta y cada respuesta del schema estén visibles en
 * la página, con el mismo texto. El documento del sprint traía las dos copias
 * escritas por separado y ya diferían (ej. el schema del hub preguntaba "¿Qué
 * hace una agencia de marketing digital en Bolivia?", pregunta que no existía
 * en el bloque visible). Cuando ambas versiones existían se conservó la del
 * schema, que es la más completa y nombra a la marca.
 *
 * Nada de este texto fue reescrito: todo sale del contenido aprobado.
 */

export interface Faq {
  question: string
  answer: string
}

export type ServiceSlug =
  | 'agencia-de-marketing-digital'
  | 'diseno-web'
  | 'redes-sociales'
  | 'publicidad'
  | 'automatizacion-ia'
  | 'branding'

export const SITE_URL = 'https://groupquimera.com.bo'

export const SERVICE_FAQS: Record<ServiceSlug, Faq[]> = {
  'agencia-de-marketing-digital': [
    {
      question: '¿Qué hace una agencia de marketing digital en Bolivia?',
      answer:
        'Una agencia de marketing digital en Bolivia como Quimera Group se encarga de posicionar tu empresa en Google, gestionar tus redes sociales, crear y optimizar campañas de publicidad pagada en Google y Meta, y automatizar procesos de comunicación con clientes usando inteligencia artificial.',
    },
    {
      question: '¿Cuánto cuesta contratar una agencia de marketing digital en Santa Cruz?',
      answer:
        'El costo depende de los servicios que necesites. En Quimera Group ofrecemos planes adaptados a distintos tamaños de empresa en Santa Cruz. Contáctanos para recibir una cotización gratuita personalizada según tus objetivos y presupuesto.',
    },
    {
      question: '¿En cuánto tiempo se ven resultados con el marketing digital?',
      answer:
        'Depende del canal. Con publicidad pagada (Google Ads o Meta Ads) los resultados pueden verse desde la primera semana. Con SEO orgánico, los resultados sólidos suelen aparecer entre 3 y 6 meses. En Quimera Group combinamos ambos enfoques para tener resultados rápidos y sostenibles.',
    },
    {
      question: '¿Trabajan solo con empresas grandes o también con pymes?',
      answer:
        'Trabajamos con empresas de todos los tamaños en Santa Cruz y Bolivia. Tenemos planes para pymes que quieren crecer online sin gastar como una corporación.',
    },
    {
      question: '¿Tienen que venir a mi empresa o trabajan remoto?',
      answer:
        'Trabajamos de ambas formas. Tenemos clientes presenciales en Santa Cruz y clientes remotos en toda Bolivia. La primera reunión de diagnóstico es gratuita y puede ser online.',
    },
  ],

  'diseno-web': [
    {
      question: '¿Cuánto cuesta hacer una página web en Bolivia?',
      answer:
        'El costo de una página web en Bolivia varía según la complejidad del proyecto. En Quimera Group trabajamos con distintos presupuestos: desde landing pages sencillas hasta sitios corporativos completos con e-commerce. Contáctanos para recibir una propuesta gratuita adaptada a tu negocio.',
    },
    {
      question: '¿Cuánto tiempo tarda el diseño de una página web?',
      answer:
        'Una landing page básica puede estar lista en 7 a 10 días hábiles. Un sitio web corporativo completo tarda entre 3 y 6 semanas dependiendo del contenido y funcionalidades requeridas.',
    },
    {
      question: '¿El diseño web incluye posicionamiento en Google?',
      answer:
        'Sí. En Quimera Group todos los sitios web se construyen con SEO técnico desde el inicio: velocidad de carga, estructura de URLs, etiquetas correctas y código limpio.',
    },
    {
      question: '¿Puedo actualizar el contenido yo mismo después de la entrega?',
      answer:
        'Sí. Integramos un CMS para que puedas actualizar textos, imágenes y productos sin necesitar a un desarrollador.',
    },
  ],

  'redes-sociales': [
    {
      question: '¿Qué incluye el servicio de gestión de redes sociales?',
      answer:
        'El servicio de Quimera Group incluye: creación de contenido visual y redacción de copys, publicación según calendario editorial, atención a comentarios y mensajes directos, reportes mensuales de rendimiento y, si lo necesitas, gestión de campañas pagadas en Facebook e Instagram.',
    },
    {
      question: '¿Cuántas publicaciones incluye el servicio mensual?',
      answer:
        'Depende del plan que elijas. En Quimera Group ofrecemos desde 12 hasta 30 publicaciones mensuales según el nivel de actividad que necesite tu marca.',
    },
    {
      question: '¿Ustedes crean el contenido o yo les tengo que mandar el material?',
      answer:
        'Creamos nosotros. Redactamos los textos, diseñamos las piezas visuales y producimos el video. Solo necesitamos información sobre tu empresa y tus servicios al inicio.',
    },
    {
      question: '¿Sirve gestionar redes sociales para empresas B2B en Bolivia?',
      answer:
        'Sí. Para empresas B2B en Bolivia recomendamos enfocarse en LinkedIn y contenido educativo en Instagram. En Quimera Group adaptamos la estrategia al tipo de cliente que busca tu empresa.',
    },
    {
      question: '¿Puedo ver y aprobar el contenido antes de que se publique?',
      answer:
        'Sí. Compartimos el calendario mensual con anticipación para que revises y apruebes cada pieza antes de publicarla.',
    },
  ],

  publicidad: [
    {
      question: '¿Cuánto presupuesto necesito para hacer publicidad digital en Bolivia?',
      answer:
        'Puedes empezar con presupuestos pequeños. En Bolivia es posible hacer publicidad efectiva en Google y Meta desde USD 100 al mes en inversión publicitaria. En Quimera Group te ayudamos a definir el presupuesto ideal según tu industria y objetivos en Santa Cruz.',
    },
    {
      question: '¿Es mejor Google Ads o Facebook Ads para mi negocio en Bolivia?',
      answer:
        'Depende de tu objetivo. Google Ads funciona mejor cuando los clientes ya buscan tu producto o servicio. Facebook e Instagram Ads son más efectivos para generar demanda y llegar a nuevas audiencias. En Quimera Group analizamos tu caso específico y te recomendamos la plataforma o combinación ideal.',
    },
    {
      question: '¿Cómo sé si mi publicidad digital está funcionando?',
      answer:
        'En Quimera Group entregamos reportes mensuales con métricas clave: impresiones, clics, costo por resultado y conversiones. También configuramos seguimiento de conversiones para que veas exactamente cuántas consultas o ventas generó cada campaña en Bolivia.',
    },
    {
      question: '¿Puedo pausar la publicidad cuando quiera?',
      answer:
        'Sí. No hay contratos forzosos. Podés pausar, ajustar o escalar el presupuesto en cualquier momento.',
    },
  ],

  'automatizacion-ia': [
    {
      question: '¿Necesito saber programar para automatizar mi empresa con IA?',
      answer:
        'No. En Quimera Group implementamos herramientas como n8n y chatbots de WhatsApp que permiten automatizar procesos sin escribir código. Nuestro equipo configura todo por ti y te capacita para administrarlo.',
    },
    {
      question: '¿Cuánto tiempo tarda en implementarse la automatización?',
      answer:
        'Depende de la complejidad del proceso. Un bot de WhatsApp básico puede estar listo en 5 a 7 días hábiles. Automatizaciones más complejas con múltiples integraciones pueden tardar entre 2 y 4 semanas.',
    },
    {
      question: '¿La automatización con IA sirve para pequeñas empresas en Bolivia?',
      answer:
        'Sí. De hecho, las pymes son las que más se benefician porque reducen costos operativos sin contratar personal adicional. Quimera Group tiene planes adaptados a distintos tamaños de empresa en Bolivia.',
    },
    {
      question: '¿Qué pasa si el cliente hace una pregunta que el bot no sabe responder?',
      answer:
        'El sistema escala automáticamente al equipo humano. El bot maneja lo que puede y avisa cuando necesita ayuda.',
    },
  ],

  branding: [
    {
      question: '¿Qué incluye un servicio de branding completo en Bolivia?',
      answer:
        'Un branding completo con Quimera Group incluye: diseño de logo y sistema visual, paleta de colores, tipografías, tono de voz, brand book con guidelines de uso, mockups en distintas aplicaciones (redes sociales, papelería, señalética) y manual de identidad para que tu equipo lo aplique correctamente.',
    },
    {
      question: '¿Cuánto tiempo tarda el desarrollo de una identidad de marca?',
      answer:
        'Un proyecto de branding completo con Quimera Group tarda entre 3 y 5 semanas, dependiendo de la complejidad y los ciclos de revisión. Trabajamos en etapas: investigación, propuesta de concepto, desarrollo y entrega final.',
    },
    {
      question: '¿Por qué es importante el branding para una empresa en Santa Cruz?',
      answer:
        'En un mercado competitivo como Santa Cruz, el branding es lo que hace que te elijan a ti sobre la competencia. Una identidad visual consistente genera confianza, profesionalismo y reconocimiento. Las empresas con branding sólido venden más porque sus clientes las recuerdan y las recomiendan.',
    },
    {
      question: '¿Pueden hacer el rebranding de una marca que ya existe?',
      answer:
        'Sí. Trabajamos tanto con marcas nuevas como con empresas que necesitan modernizar o redefinir su identidad visual.',
    },
  ],
}

/**
 * Ruta real de cada bloque de FAQ.
 *
 * Hace falta porque el slug NO siempre es la URL: el hub se llama
 * 'agencia-de-marketing-digital' (la keyword que se busca en Google) pero vive
 * en /servicios. Sin este mapa, el @id del schema apuntaba a
 * groupquimera.com.bo/agencia-de-marketing-digital/, una URL que no existe.
 */
export const SERVICE_ROUTES: Record<ServiceSlug, string> = {
  'agencia-de-marketing-digital': '/servicios',
  'diseno-web': '/diseno-web',
  'redes-sociales': '/redes-sociales',
  publicidad: '/publicidad',
  'automatizacion-ia': '/automatizacion-ia',
  branding: '/branding',
}

/** Construye el schema FAQPage de una página a partir de sus FAQ visibles. */
export const buildFaqPageSchema = (slug: ServiceSlug) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${SITE_URL}${SERVICE_ROUTES[slug]}#faq`,
  mainEntity: SERVICE_FAQS[slug].map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: answer,
    },
  })),
})
