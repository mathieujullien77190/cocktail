// Tout le bois de la soirée : décorations de verre, prénoms des invités et deux plaques à scanner (la page des commandes, le Wi-Fi).
// Écrit le modèle « Cocktails » du projet CNC voisin. Usage : npm run cnc (environ une minute).
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const CNC = fileURLToPath(new URL('../../cnc/', import.meta.url))
if (!existsSync(CNC)) throw new Error(`Projet CNC introuvable : ${CNC}`)

execFileSync(process.execPath, ['scripts/models/cocktails.mjs', '--page=https://mathieujullien77190.github.io/cocktail/commande.html'], { cwd: CNC, stdio: 'inherit' })
