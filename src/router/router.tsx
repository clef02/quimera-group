import { createBrowserRouter } from "react-router";
import { HomePage } from "../pages/home";
import { ServicesPage } from "../pages/services";
import { ProyectosPage } from "../pages/proyectos";
import { NosotrosPage } from "../pages/nosotros";
import { ContactoPage } from "../pages/contacto";
import { Layout } from "../components/Layout";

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
                element: <ServicesPage />,
            },
            {
                path: "/proyectos",
                element: <ProyectosPage />,
            },
            {
                path: "/nosotros",
                element: <NosotrosPage />,
            },
            {
                path: "/contacto",
                element: <ContactoPage />,
            },
        ],
    },
])
