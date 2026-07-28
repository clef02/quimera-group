import type { Project } from '../components/ProjectSheet'
import { asset } from '../utils/asset'

export const projects: Project[] = [
  {
    title: 'Quimera Hosting',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/quimerahosting/quimera-hosting.webp'),
    description: 'Plataforma de hosting web de Quimera Group. "Crea, publica y escala, sin que el hosting te frene": un sitio con búsqueda y transferencia de dominios, planes claros y un flujo de contratación sin fricción, optimizado para conversión.',
    url: 'https://quimerahosting.com/',
  },
  {
    title: 'Shiba',
    year: '2025',
    category: 'Web',
    image: asset('src/assets/webs/shiva/image.webp'),
    description: 'Dos sitios para el grupo Shiba, distribuidor de climatización en Bolivia: IKA y LTR. Cada marca con su identidad propia, sobre una misma base técnica — webs rápidas, optimizadas para conversión por WhatsApp y pensadas para mostrar catálogo y precios sin fricción.',
    links: [
      { label: 'Ver IKA', url: 'https://ika.com.bo/' },
      { label: 'Ver LTR', url: 'https://ltr.com.bo/' },
    ],
    gallery: [
      asset('src/assets/webs/shiva/image2.webp'),
    ],
  },
  {
    title: 'Grupo Givera',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/grupogivera/grupogivera.webp'),
    description: 'Sitio corporativo para Grupo Givera, empresa con más de 35 años en nutrición vegetal, ingeniería de aplicación y maquinaria agrícola. Diseñamos una web que transmite respaldo científico y técnico, con su catálogo de productos —fertilizantes, bioestimulantes y tratamiento de semillas— presentado sin fricción.',
    url: 'https://grupogivera.com/',
  },
  {
    title: 'Peredo.ai',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/peredo.ai/peredo.webp'),
    description: 'Sitio profesional del Dr. Marcelo Peredo, ejecutivo de ciberseguridad, Global CISO y AI Risk Strategist. Una web personal que transmite autoridad: ayuda a gobiernos y empresas a construir infraestructuras digitales seguras, resilientes y preparadas para el futuro.',
    url: 'https://peredo.ai/',
  },
  {
    title: 'Bolecuarg',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/bolecuarg/bolecuarg.webp'),
    description: 'Sitio para Bolecuarg, empresa agrícola fundada en 1989 con soluciones integrales para el productor rural: fertilizantes de formulación propia —Blumax, Zincosol— y maquinaria agrícola Bernardin. Una web con tono cercano y técnico —"la tierra habla, nosotros escuchamos"— pensada para transmitir confianza, mostrar el portafolio y priorizar el asesoramiento personalizado.',
    url: 'https://bolecuarg.com/',
  },
  {
    title: 'Natukira',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/natukira/natukira.webp'),
    description: 'Sitio para Natukira, marca boliviana de desodorantes naturales para niños y adolescentes. Productos 100% naturales y veganos, libres de disruptores endocrinos, con aromas suaves —naranja, mandarina, rosas—. Una web cálida y dermo-consciente, dirigida a padres que priorizan el cuidado real de la piel de sus hijos.',
    url: 'https://natukira.com/',
  },
  {
    title: 'Talento y Empleabilidad Hub',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/talento/talento.webp'),
    description: 'Sitio para Talento y Empleabilidad Hub, consultora boliviana de gestión de talento humano y empleabilidad. Ofrece mentorías, formación profesional, selección de personal y consultoría estratégica en RR. HH. con foco en impacto social, inclusión e igualdad de género. Una web pensada para conectar tanto a profesionales que buscan crecer como a empresas que necesitan optimizar su gestión de talento.',
    url: 'https://talentoyempleabilidadhub.com/',
  },
  {
    title: 'CAMEBOL Santa Cruz',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/camebol/camebol.webp'),
    description: 'Sitio para CAMEBOL Santa Cruz, filial de la Cámara de Mujeres Empresarias de Bolivia. Fundada en 2015, agrupa a emprendedoras y empresarias con el objetivo de generar oportunidades, networking, capacitación y visibilidad. Una web institucional que transmite liderazgo femenino, crecimiento sostenible y responsabilidad social, dirigida a asociadas, aliadas estratégicas y la comunidad empresarial cruceña.',
    url: 'https://camebolscz.com/',
  },
  {
    title: 'Victlan',
    year: '2026',
    category: 'Web',
    image: asset('src/assets/webs/vitlan/vitlan.webp'),
    description: 'Sitio para Victlan, desarrolladora inmobiliaria con un modelo vertical que integra constructora, desarrolladora e inmobiliaria en un mismo proceso. Una web con estética arquitectónica y editorial que transmite solidez y visión —"Building better ways to live"—: espacios modernos, seguros y diseñados para trascender.',
    url: 'https://victlan.com/',
  },
  {
    title: 'Tu Estilo Favorito',
    year: '2026',
    category: 'Contenido',
    image: asset('src/assets/contenido/tu-estilo-favorito/tu-estilo1.mp4'),
    videos: [
      asset('src/assets/contenido/tu-estilo-favorito/tu-estilo1.mp4'),
      asset('src/assets/contenido/tu-estilo-favorito/tu-estilo2.mp4'),
    ],
  },
  {
    title: 'Shiba',
    year: '2026',
    category: 'Contenido',
    image: asset('src/assets/contenido/shiva/WhatsApp Video 2026-05-15 at 11.25.19.mp4'),
    videos: [
      asset('src/assets/contenido/shiva/WhatsApp Video 2026-05-15 at 11.25.19.mp4'),
      asset('src/assets/contenido/shiva/WhatsApp Video 2026-05-15 at 11.25.19 (1).mp4'),
    ],
  },
  {
    title: 'Servicentro',
    year: '2026',
    category: 'Contenido',
    image: asset('src/assets/contenido/servicentro/WhatsApp Video 2026-05-15 at 11.25.20.mp4'),
    videos: [
      asset('src/assets/contenido/servicentro/WhatsApp Video 2026-05-15 at 11.25.20.mp4'),
      asset('src/assets/contenido/servicentro/WhatsApp Video 2026-05-15 at 11.25.20 (1).mp4'),
    ],
  },
  {
    title: 'Metal Forte',
    year: '2026',
    category: 'Contenido',
    image: asset('src/assets/contenido/metal-forte/WhatsApp Video 2026-05-15 at 11.25.24.mp4'),
    videos: [
      asset('src/assets/contenido/metal-forte/WhatsApp Video 2026-05-15 at 11.25.24.mp4'),
      asset('src/assets/contenido/metal-forte/WhatsApp Video 2026-05-15 at 11.25.24 (1).mp4'),
    ],
  },
  {
    title: 'Rekids',
    year: '2026',
    category: 'Contenido',
    image: asset('src/assets/contenido/rekids/WhatsApp Video 2026-05-15 at 11.25.23.mp4'),
    videos: [
      asset('src/assets/contenido/rekids/WhatsApp Video 2026-05-15 at 11.25.23.mp4'),
    ],
  },
  {
    title: 'Patio Belén',
    year: '2026',
    category: 'Contenido',
    image: asset('src/assets/contenido/patio-belen/WhatsApp Video 2026-05-15 at 11.25.23 (1).mp4'),
    videos: [
      asset('src/assets/contenido/patio-belen/WhatsApp Video 2026-05-15 at 11.25.23 (1).mp4'),
    ],
  },
  {
    title: 'Sapien9',
    year: '2024',
    category: 'Web',
    image: asset('src/assets/webs/sapien9/sapiens9.webp'),
    description: 'Sitio corporativo para Sapien9, plataforma de ciberseguridad empresarial. Diseñamos una experiencia que transmite autoridad y confianza desde el primer scroll: visual premium, narrativa clara y código optimizado para velocidad y conversión.',
    url: 'https://sapien9.com/',
  },
  {
    title: 'Bolivia Fitness',
    year: '2026',
    category: 'Automatización con IA',
    image: asset('src/assets/automatizaciones/boliviafitness/mockupbolivia.webp'),
    description: 'Chatbot automatizado de atención y venta para Bolivia Fitness. Brinda atención de calidad mostrando los productos que busca el cliente, pregunta cuál le interesa y registra el pedido para pago, con opción de recojo o envío. Todo queda en base de datos y se envía a Lovable, donde los trabajadores revisan conversaciones, intervienen, gestionan pedidos y registran nuevas sucursales, productos o promociones.',
  },
  {
    title: 'Academia Diamond Art',
    year: '2026',
    category: 'Automatización con IA',
    image: asset('src/assets/automatizaciones/diamont/mockupdiamont.webp'),
    description: 'Chatbot especializado en inscripciones para Academia Diamond Art, academia de danza para niñas desde los 3 años: baby ballet de 3 a 6 años y disciplinas para edades mayores con horarios y costos variados. Da la bienvenida, muestra las sucursales —con ubicación en Maps— y los servicios de cada una. Todo queda registrado en Google Sheets para que el equipo revise la información y esté atento a clases de prueba o inscripciones, con intervención humana cuando lo vean necesario.',
  },
  {
    title: 'Meta Miami Investment Forum',
    year: '2026',
    category: 'Automatización con IA',
    image: asset('src/assets/automatizaciones/metaMiami/mockupmiami.webp'),
    description: 'Agente de IA con capacidad de venta y asignación de asesoría para Meta Miami Investment Forum, firma inmobiliaria. Automatiza la conversación y la atención al cliente, asignando a los encargados de Meta Miami para guiar al cliente en citas o llamadas agendadas. La plataforma para el equipo está montada en GoHighLevel: ingresan, revisan asignaciones y atienden directamente al cliente, con todos los datos de cada interacción registrados.',
  },
  {
    title: 'Shiba Hogar',
    year: '2026',
    category: 'Automatización con IA',
    image: asset('src/assets/automatizaciones/shiva/mockupshiva.webp'),
    description: 'Agente de IA con capacidad de venta y asesoría de aires acondicionados para Shiba Hogar. Atiende al cliente, cierra la venta, avisa al encargado cuando se realiza un depósito y envía la ubicación para cotizar. Toda la conversación queda en Google Sheets —junto a los productos y las preguntas frecuentes que el agente consulta— para que el asesor revise ventas y clientes, con intervención humana en vivo cuando se necesita. (En desarrollo)',
  },
  {
    title: 'Xiaomi',
    year: '2026',
    category: 'Automatización con IA',
    image: asset('src/assets/automatizaciones/xiami/mockupxiaomi.webp'),
    description: 'Chatbot de registro para la promoción del Día de la Madre de Xiaomi, con copia de los datos de conversación para auditoría de los participantes. Hace las preguntas para inscribir al cliente en el sorteo, valida los datos y guarda todo en Google Sheets para que el equipo de Xiaomi revise los registros; las imágenes enviadas se registran en una plataforma aparte.',
  },
  {
    title: 'Quimera AI',
    year: '2026',
    category: 'Automatización con IA',
    image: asset('src/assets/automatizaciones/quimera/quimera.webp'),
    description: 'Chatbot oficial de Quimera Group, encargado de la atención al cliente y de presentar los servicios del área Tech: desarrollo web, automatizaciones con IA, hosting y soluciones digitales a medida. Atiende consultas iniciales, califica leads, muestra el portafolio de servicios y conecta al cliente con el equipo según la necesidad concreta —todo con respuestas conversacionales que reflejan el tono de la marca y aceleran la conversión de visitantes en clientes.',
  },
  {
    title: 'Dudu Service',
    year: '2026',
    category: 'Branding',
    image: asset('src/assets/branding/portada-dudu.webp'),
    gallery: [
      asset('src/assets/branding/dudu-1.webp'),
      asset('src/assets/branding/dudu-2.webp'),
    ],
  },
  {
    title: 'Welding Solutions',
    year: '2026',
    category: 'Branding',
    image: asset('src/assets/branding/portada-welding.webp'),
    gallery: [
      asset('src/assets/branding/welding-1.webp'),
      asset('src/assets/branding/welding-2.webp'),
    ],
  },
  {
    title: 'Seremar',
    year: '2026',
    category: 'Branding',
    image: asset('src/assets/branding/portada-seremar.webp'),
    gallery: [
      asset('src/assets/branding/seremar-1.webp'),
      asset('src/assets/branding/seremar-2.webp'),
    ],
  },
  {
    title: 'Fisio y Spa',
    year: '2026',
    category: 'Branding',
    image: asset('src/assets/branding/portada-fisiospa.webp'),
  },
  {
    title: 'ShibaHogar',
    year: '2026',
    category: 'Branding',
    image: asset('src/assets/branding/portada-shiva.webp'),
  },
  {
    title: 'Tecnotel',
    year: '2026',
    category: 'Branding',
    image: asset('src/assets/branding/portada-tecnotel.webp'),
  },
  {
    title: 'Tu Estilo Favorito',
    year: '2026',
    category: 'Branding',
    image: asset('src/assets/branding/portada-tuestilofavorito.webp'),
  },
]

export const categories = ['Todos', 'Web', 'Anuncios', 'Contenido', 'Automatización con IA', 'Branding']

export const adsGallery: string[] = [
  ...Array.from({ length: 17 }, (_, i) => asset(`src/assets/anuncios/${i + 1}.webp`)),
  asset('src/assets/anuncios/post2.webp'),
  asset('src/assets/anuncios/post3.webp'),
  asset('src/assets/anuncios/post4.webp'),
  asset('src/assets/anuncios/post5.webp'),
  asset('src/assets/anuncios/post6.webp'),
  asset('src/assets/anuncios/post7.webp'),
  asset('src/assets/anuncios/post8.webp'),
  asset('src/assets/anuncios/post9.webp'),
  asset('src/assets/anuncios/post10.webp'),
  asset('src/assets/anuncios/post11.webp'),
  asset('src/assets/anuncios/post12.webp'),
  asset('src/assets/anuncios/post13.webp'),
  asset('src/assets/anuncios/post14.webp'),
  asset('src/assets/anuncios/post15.webp'),
]

/**
 * Busca un proyecto por título + categoría (algunos proyectos comparten
 * título entre categorías — ej. "Shiba" existe en Web y Contenido).
 */
export const findProject = (title: string, category: string): Project | undefined =>
  projects.find((p) => p.title === title && p.category === category)
