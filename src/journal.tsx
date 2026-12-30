import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Guard from '@/components/Guard'
import Logs from '@/components/Logs'
import Notice from '@/components/ui/Notice'
import { ORDERS_READY } from '@/constants/firebase'
import '@/styles/index.css'

createRoot(document.getElementById('root')!).render(<StrictMode><Guard>{ORDERS_READY ? <Logs /> : <Notice title="Bientôt">Les commandes ne sont pas encore ouvertes.</Notice>}</Guard></StrictMode>)
