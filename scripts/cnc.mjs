// Plaque en bois à scanner pour entrer dans la soirée : écrit le modèle « Cocktails, invités » du projet CNC voisin.
// Usage : npm run cnc -- <code de la soirée>. Le modèle contient le code : le projet CNC l'ignore dans Git.
import { execFileSync } from 'node:child_process'
import { existsSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { encode } from 'uqr'

const CNC = fileURLToPath(new URL('../../cnc/', import.meta.url))
const code = process.argv[2] ?? ''
if (!/^\d{4}$/.test(code) || new Set(code).size !== 4) throw new Error('Il faut le code de la soirée : quatre chiffres différents.')
if (!existsSync(CNC)) throw new Error(`Projet CNC introuvable : ${CNC}`)

// Correction moyenne : le carré se lit encore avec une petite pièce abîmée.
const { data, size } = encode(`https://mathieujullien77190.github.io/cocktail/commande.html#${code}`, { ecc: 'M', border: 0 })
const runs = data.flatMap((row, y) => row.flatMap((on, x) => (on && !row[x - 1] ? [{ x, y, n: [...row.slice(x), false].indexOf(false) }] : [])))
const file = `${CNC}scripts/models/cocktail-invites.runs.json`
writeFileSync(file, JSON.stringify({ size, runs }))
execFileSync(process.execPath, ['scripts/models/wifi-invite.mjs', file, '--id=cocktail-invites', '--nom=Cocktails, invités', `--texte=code : ${code}`], { cwd: CNC, stdio: 'inherit' })
