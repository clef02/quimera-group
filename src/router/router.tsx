import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import { HomePage } from "../pages/home";
import { Layout } from "../components/Layout";
import { NotFoundPage } from "../pages/notFound";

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

const lazyRoute = (Page: React.ComponentType) => (
    <Suspense fallback={null}>
        <Page />
    </Suspense>
);

export const router = createBrowserRouter([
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

            // Redirects de rutas en inglés al equivalente en español.
            // Cubre la navegación JS — el 301 real lo hace Vercel en vercel.json.
            { path: "/services", element: <Navigate to="/servicios" replace /> },
            { path: "/projects", element: <Navigate to="/proyectos" replace /> },
            { path: "/contact", element: <Navigate to="/contacto" replace /> },

            // Catch-all: cualquier ruta desconocida cae en la página 404.
            { path: "*", element: <NotFoundPage /> },
        ],
    },
])
