import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router";
import { HomePage } from "../pages/home";
import { Layout } from "../components/Layout";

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
        children: [
            {
                path: "/",
                element: <HomePage />,
            },
            {
                path: "/services",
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
        ],
    },
])
