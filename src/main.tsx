import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.tsx'
import { initTranslation } from './lib/translate'

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
)

// Production pages are prerendered to static HTML (see scripts/prerender.mjs) — hydrate them.
// In dev the root is empty, so fall back to a normal client render.
if (container.hasChildNodes()) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}


// Restore the visitor's saved language after React has taken over the DOM.
if (document.readyState === 'complete') initTranslation()
else window.addEventListener('load', initTranslation)
