import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Guard from '@/components/Guard'
import Host from '@/components/Host'
import Notice from '@/components/ui/Notice'
import { ORDERS_READY } from '@/constants/firebase'
import '@/styles/index.css'

createRoot(document.getElementById('root')!).render(<StrictMode><Guard>{ORDERS_READY ? <Host /> : <Notice title="Bientôt">Les commandes ne sont pas encore ouvertes.</Notice>}</Guard></StrictMode>)
