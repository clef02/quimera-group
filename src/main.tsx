import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { SmoothScrollProvider } from './animations/SmoothScrollProvider.tsx'
import { SiteConfigProvider } from './components/SiteConfigProvider.tsx'

createRoot(document.getElementById('root')!).render(
    <SmoothScrollProvider>
        <SiteConfigProvider>
            <App />
        </SiteConfigProvider>
    </SmoothScrollProvider>
)
