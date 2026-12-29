import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '@/components/App'
import '@/styles/index.css'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

// Garde la page pour un magasin sans réseau ; pas pendant le développement.
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => undefined)
