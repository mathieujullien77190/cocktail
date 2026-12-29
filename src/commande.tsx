import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Order from '@/components/Order'
import Notice from '@/components/ui/Notice'
import { ORDERS_READY } from '@/constants/firebase'
import '@/styles/index.css'

createRoot(document.getElementById('root')!).render(<StrictMode>{ORDERS_READY ? <Order /> : <Notice title="Bientôt">Les commandes ne sont pas encore ouvertes.</Notice>}</StrictMode>)
