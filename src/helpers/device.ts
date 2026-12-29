/** Donné par Chrome et ses cousins seulement : ailleurs, le modèle n'est pas lisible. */
type Hints = { getHighEntropyValues: (names: string[]) => Promise<{ model?: string; platformVersion?: string }> }

const KINDS: [RegExp, string][] = [[/iPhone/, 'iPhone'], [/iPad/, 'iPad'], [/Android/, 'Android'], [/Windows/, 'Windows'], [/Macintosh/, 'Mac']]
const BROWSERS: [RegExp, string][] = [[/SamsungBrowser/, 'Samsung'], [/Edg/, 'Edge'], [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari']]
/** Comme dans les règles. */
const MAX = 60

const first = (list: [RegExp, string][], text: string): string => list.find(([sign]) => sign.test(text))?.[1] ?? 'autre'

/** « Pixel 8, Android 16, Chrome » ; pour un iPhone, qui cache son modèle, la taille de l'écran. */
export const deviceOf = async (agent: string, hints?: Hints): Promise<string> => {
  const kind = first(KINDS, agent)
  const browser = first(BROWSERS, agent)
  const size = `${screen.width}×${screen.height}`
  const apple = agent.match(/Version\/([\d.]+)/)?.[1] ?? agent.match(/ OS ([\d_]+)/)?.[1].replaceAll('_', '.')
  if (kind === 'iPhone' || kind === 'iPad') return `${kind} ${size}, iOS ${apple ?? '?'}, ${browser}`.slice(0, MAX)
  if (kind !== 'Android') return `${kind} ${size}, ${browser}`
  // Chrome cache le vrai modèle dans son nom (« Android 10; K ») et le donne ici ; Firefox et d'autres l'écrivent encore dans leur nom.
  const told = await hints?.getHighEntropyValues(['model', 'platformVersion']).catch(() => undefined)
  const [, version, model] = agent.match(/Android ([\d.]+);(?: ([^;)]+))?/) ?? []
  return `${told?.model || model || size}, Android ${told?.platformVersion?.split('.')[0] || version || '?'}, ${browser}`.slice(0, MAX)
}

/** Ce téléphone. */
export const thisDevice = (): Promise<string> => deviceOf(navigator.userAgent, (navigator as Navigator & { userAgentData?: Hints }).userAgentData)
