// Plaque en bois à scanner pour entrer dans la soirée : écrit le modèle « Cocktails, invités » du projet CNC voisin.
// Usage : npm run cnc. Pas de code à donner : le carré ouvre la page des invités.
import { execFileSync } from 'node:child_process'
import { existsSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { encode } from 'uqr'

const CNC = fileURLToPath(new URL('../../cnc/', import.meta.url))
if (!existsSync(CNC)) throw new Error(`Projet CNC introuvable : ${CNC}`)

// Correction moyenne : le carré se lit encore avec une petite pièce abîmée.
const { data, size } = encode('https://mathieujullien77190.github.io/cocktail/commande.html', { ecc: 'M', border: 0 })
const runs = data.flatMap((row, y) => row.flatMap((on, x) => (on && !row[x - 1] ? [{ x, y, n: [...row.slice(x), false].indexOf(false) }] : [])))
const file = `${CNC}scripts/models/cocktail-invites.runs.json`
writeFileSync(file, JSON.stringify({ size, runs }))
execFileSync(process.execPath, ['scripts/models/wifi-invite.mjs', file, '--id=cocktail-invites', '--nom=Cocktails, invités', '--texte=cocktails'], { cwd: CNC, stdio: 'inherit' })
