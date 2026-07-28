import { lazy, Suspense } from "react";
import { Navigate } from "react-router";
import { HomePage } from "../pages/home";
import { Layout } from "../components/Layout";
import { NotFoundPage } from "../pages/notFound";
import { blogPosts } from "../data/blog";

const ServicesPage = lazy(() =>
    import("../pages/services").then((m) => ({ default: m.ServicesPage }))
);
const ProyectosPage = lazy(() =>
    import("../pages/proyectos").then((m) => ({ default: m.ProyectosPage }))
);
const NosotrosPage = lazy(() =>
    import("../pages/nosotros").then((m) => ({ default: m.NosotrosPage }))
);
const ContactoPage = lazy(() =>
    import("../pages/contacto").then((m) => ({ default: m.ContactoPage }))
);
const DesarrolloWebPage = lazy(() =>
    import("../pages/desarrolloWeb").then((m) => ({ default: m.DesarrolloWebPage }))
);
const PublicidadPage = lazy(() =>
    import("../pages/publicidad").then((m) => ({ default: m.PublicidadPage }))
);
const RedesPage = lazy(() =>
    import("../pages/redes").then((m) => ({ default: m.RedesPage }))
);
const AutomatizacionPage = lazy(() =>
    import("../pages/automatizacion").then((m) => ({ default: m.AutomatizacionPage }))
);
const BrandingPage = lazy(() =>
    import("../pages/branding").then((m) => ({ default: m.BrandingPage }))
);
const BlogPage = lazy(() =>
    import("../pages/blog").then((m) => ({ default: m.BlogPage }))
);
const BlogArticlePage = lazy(() =>
    import("../pages/blogArticle").then((m) => ({ default: m.BlogArticlePage }))
);
const AdminLoginPage = lazy(() =>
    import("../pages/adminLogin").then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
    import("../pages/adminDashboard").then((m) => ({ default: m.AdminDashboardPage }))
);

const lazyRoute = (Page: React.ComponentType) => (
    <Suspense fallback={null}>
        <Page />
    </Suspense>
);

/**
 * Definición de rutas compartida.
 *
 * La consume createBrowserRouter en el navegador (router.tsx) y
 * createStaticRouter en el pre-render (entry-server.tsx). Tiene que ser una
 * sola fuente: si las dos listas se separan, el HTML pre-renderizado deja de
 * corresponder con lo que ve el usuario.
 */
export const routes = [
    {
        element: <Layout />,
        // errorElement: si una ruta lanza (incluyendo 404 de loader/action),
        // se renderiza la página de NotFound en vez del error crudo de RR.
        errorElement: <NotFoundPage />,
        children: [
            {
                path: "/",
                element: <HomePage />,
            },
            {
                path: "/servicios",
                element: lazyRoute(ServicesPage),
            },
            {
                path: "/proyectos",
                element: lazyRoute(ProyectosPage),
            },
            {
                path: "/nosotros",
                element: lazyRoute(NosotrosPage),
            },
            {
                path: "/contacto",
                element: lazyRoute(ContactoPage),
            },
            {
                path: "/diseno-web",
                element: lazyRoute(DesarrolloWebPage),
            },
            {
                path: "/publicidad",
                element: lazyRoute(PublicidadPage),
            },
            {
                path: "/redes-sociales",
                element: lazyRoute(RedesPage),
            },
            {
                path: "/automatizacion-ia",
                element: lazyRoute(AutomatizacionPage),
            },
            {
                path: "/branding",
                element: lazyRoute(BrandingPage),
            },
            {
                path: "/blog",
                element: lazyRoute(BlogPage),
            },
            {
                path: "/blog/:slug",
                element: lazyRoute(BlogArticlePage),
            },

            // Redirects de rutas en inglés al equivalente en español.
            // Cubre la navegación JS — el 301 real lo hace el servidor.
            { path: "/services", element: <Navigate to="/servicios" replace /> },
            { path: "/projects", element: <Navigate to="/proyectos" replace /> },
            { path: "/contact", element: <Navigate to="/contacto" replace /> },

            // Catch-all: cualquier ruta desconocida cae en la página 404.
            { path: "*", element: <NotFoundPage /> },
        ],
    },

    // Panel de administración — fuera del Layout (sin navbar/footer/intro del
    // sitio) y sin pre-render (no está en PRERENDER_ROUTES ni en el sitemap).
    {
        path: "/admin/login",
        element: lazyRoute(AdminLoginPage),
    },
    {
        path: "/admin",
        element: lazyRoute(AdminDashboardPage),
    },
]

/** Rutas que se pre-renderizan a HTML propio. Mantener sincronizada con public/sitemap.xml. */
export const PRERENDER_ROUTES = [
    "/", "/servicios", "/proyectos", "/nosotros", "/contacto",
    "/diseno-web", "/publicidad", "/redes-sociales", "/automatizacion-ia", "/branding",
    "/blog",
    ...blogPosts.map((p) => `/blog/${p.slug}`),
]
