import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MAX_SHOWN, STORAGE } from '@/constants'
import { FIREBASE_CONFIG } from '@/constants/firebase'
import { deviceOf } from '@/helpers/device'
import * as api from '@/helpers/orders'
import { networkOf, thisPlace } from '@/helpers/place'
import { useNow } from '@/helpers/useNow'
import { useStored } from '@/helpers/useStored'
import type { Order, Party } from '@/types'
import { fake } from './fake-firebase'
import { change, orderOf, placed, stored } from './tools'

const fail = (e: Error) => { throw e }
const settle = () => new Promise((r) => setTimeout(r))

describe('commandes dans la base', () => {
  it('se connecte sans compte, une seule fois', async () => {
    await api.enter()
    expect(fake.opened).toEqual([expect.objectContaining({ projectId: 'demo-cocktail' })])
    expect(fake.emulators).toBe(2)
    fake.failNext('auth')
    await expect(api.enter()).resolves.toBeUndefined()
  })
  it('numérote les commandes à la suite', () => {
    expect(api.nextId('moi', [])).toBe('moi_1')
    expect(api.nextId('moi', [orderOf('daiquiri', { id: 'moi_2' }), orderOf('daiquiri', { id: 'moi_10' })])).toBe('moi_11')
  })
  it('lit les commandes de la plus ancienne à la plus récente, anciennes données comprises', async () => {
    let seen: Order[] = []
    let live = false
    fake.seed('orders/a_2', stored('a', 'Thibou', 'daiquiri', 'taken', 200))
    fake.seed('orders/a_1', stored('a', 'Thibou', 'planteur', 'served', 100, { servedAt: 150 }))
    fake.seed('orders/b_1', stored('b', 'Manou', 'planteur'))
    const stop = api.watchMine('a', (orders, fresh) => { seen = orders; live = fresh }, fail)
    await settle()
    expect(seen).toEqual([expect.objectContaining({ id: 'a_1', at: 100, servedAt: 150 }), expect.objectContaining({ id: 'a_2', status: 'taken', servedAt: undefined })])
    expect(live).toBe(true)
    stop()
    expect(fake.watching('orders')).toBe(0)
  })
  it('donne l’heure du moment à ce que le serveur n’a pas encore daté', async () => {
    let party: Party | null | undefined
    let seen: Order[] = []
    fake.seed('parties/1234', { open: true })
    fake.seed('orders/a_1', { uid: 'a', name: 'Thibou', cocktail: 'daiquiri', status: 'todo' })
    api.watchParty((p) => { party = p }, fail)
    api.watchOrders((o) => { seen = o }, fail)
    await settle()
    expect(Date.now() - party!.at).toBeLessThan(2000)
    expect(Date.now() - seen[0].at).toBeLessThan(2000)
  })
  it('ferme seule la soirée au bout d’un jour', () => {
    const day = 24 * 3_600_000
    expect(api.isOpen({ code: '1234', open: true, at: Date.now() - day + 5000, out: [], menu: false })).toBe(true)
    expect(api.isOpen({ code: '1234', open: true, at: Date.now() - day - 1, out: [], menu: false })).toBe(false)
    expect(api.isOpen({ code: '1234', open: false, at: Date.now(), out: [], menu: false })).toBe(false)
  })
  it('explique un refus', () => {
    expect(api.reasonOf({ code: 'resource-exhausted' })).toContain('limite gratuite')
    expect(api.reasonOf({})).toContain('pas de chance')
  })
  it('prend la dernière soirée ouverte', async () => {
    let party: Party | null | undefined
    api.watchParties((p) => { party = p }, fail)
    await settle()
    expect(party).toBeNull()
    fake.seed('parties/1111', { open: false, at: 100 })
    fake.seed('parties/2222', { open: true, at: 200 })
    expect(party).toMatchObject({ code: '2222', open: true })
  })
  it('efface tout, par lots, sauf le mot de passe et les appareils du bar', async () => {
    for (let i = 0; i < 501; i += 1) fake.seed(`orders/a_${i}`, stored('a', 'Thibou', 'daiquiri'))
    for (const path of ['parties/1234', 'ratings/a_daiquiri', 'members/a', 'visits/a_0', 'blocked/b', 'hosts/h', 'secrets/bar']) fake.seed(path, {})
    await api.eraseParty()
    expect(['parties', 'orders', 'ratings', 'members', 'visits', 'blocked'].flatMap(fake.paths)).toEqual([])
    expect(['hosts', 'secrets'].flatMap(fake.paths)).toHaveLength(2)
  })
  it('finit d’effacer avant de déconnecter le bar, même après un échec', async () => {
    for (const path of ['parties/1234', 'visits/a_0', 'blocked/b', 'hosts/h']) fake.seed(path, {})
    const erased = api.eraseParty()
    const left = api.leaveBar('h')
    expect(fake.paths('hosts')).toHaveLength(1)
    await left
    expect(['visits', 'blocked', 'hosts'].flatMap(fake.paths)).toEqual([])
    await erased
    fake.seed('parties/1234', {})
    fake.seed('hosts/h', {})
    fake.failNext('parties')
    await expect(api.eraseParty()).rejects.toBeDefined()
    await api.leaveBar('h')
    expect(fake.paths('hosts')).toEqual([])
  })
  it('ne lit jamais plus que le plafond', async () => {
    let seen: Order[] = []
    for (let i = 0; i <= MAX_SHOWN; i += 1) fake.seed(`orders/a_${i}`, stored('a', 'Thibou', 'daiquiri'))
    api.watchOrders((o) => { seen = o }, fail)
    await settle()
    expect(seen).toHaveLength(MAX_SHOWN)
  })
  it('note cent connexions au plus, sans gêner si c’est refusé', async () => {
    fake.failNext('visits')
    await api.logVisit('moi', '1234', 'Thibou')
    expect(fake.paths('visits')).toEqual([])
    await api.logVisit('moi', '1234', 'Thibou')
    expect(fake.get('visits/moi_1')).toMatchObject({ uid: 'moi', code: '1234', name: 'Thibou', device: 'autre 1024×768, autre' })
    localStorage.setItem(STORAGE.visits, '100')
    await api.logVisit('moi', '1234', 'Thibou')
    expect(fake.paths('visits')).toHaveLength(1)
  })
  it('situe le téléphone à peu près, sans garder son adresse', async () => {
    placed('203.0.113.7', { city: 'Paris', organization_name: 'Free SAS' })
    await api.logVisit('moi', '1234', 'Thibou')
    const visit = fake.get('visits/moi_0')!
    expect(visit).toMatchObject({ place: 'Paris, Free SAS', network: networkOf('203.0.113.7') })
    expect(JSON.stringify(visit)).not.toContain('203.0')
    expect(networkOf('203.0.113.8')).not.toBe(visit.network)
    placed('203.0.113.7', { organization_name: 'Orange' })
    expect((await thisPlace())!.place).toBe('Orange')
  })
  it.each([['en panne', async () => { throw new Error('panne') }], ['bavard', async () => ({ json: async () => ({ erreur: 'trop de demandes' }) })], ['illisible', async () => ({ json: async () => { throw new SyntaxError('html') } })]])('note l’arrivée même avec un service %s', async (_, answer) => {
    vi.stubGlobal('fetch', answer)
    await api.logVisit('moi', '1234', 'Thibou')
    expect(fake.get('visits/moi_0')).toMatchObject({ name: 'Thibou' })
    expect(fake.get('visits/moi_0')).not.toHaveProperty('place')
  })
  it.each([
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) Version/26.1 Mobile Safari/604.1', undefined, 'iPhone 1024×768, iOS 26.1, Safari'],
    ['Mozilla/5.0 (iPad; CPU OS 18_5 like Mac OS X) CriOS/140.0 Mobile Safari/604.1', undefined, 'iPad 1024×768, iOS 18.5, Chrome'],
    ['iPhone', undefined, 'iPhone 1024×768, iOS ?, autre'],
    ['Mozilla/5.0 (Linux; Android 10; K) Chrome/140.0 Mobile Safari/537.36', { model: 'Pixel 8', platformVersion: '16.0.0' }, 'Pixel 8, Android 16, Chrome'],
    ['Mozilla/5.0 (Linux; Android 14; SM-S911B) SamsungBrowser/28.0 Chrome/130.0 Mobile Safari/537.36', {}, 'SM-S911B, Android 14, Samsung'],
    ['Mozilla/5.0 (Android 15; Mobile; rv:140.0) Firefox/140.0', undefined, 'Mobile, Android 15, Firefox'],
    ['Android', 'refus', '1024×768, Android ?, autre'],
    ['Mozilla/5.0 (Windows NT 10.0) Chrome/140.0 Safari/537.36 Edg/140.0', undefined, 'Windows 1024×768, Edge'],
  ])('reconnaît le téléphone : %s', async (agent, told, seen) => {
    const hints = told === undefined ? undefined : { getHighEntropyValues: async () => { if (typeof told === 'string') throw new Error(told); return told } }
    expect(await deviceOf(agent, hints)).toBe(seen)
  })
  it('n’ouvre les commandes en ligne que si la base est réglée', async () => {
    vi.resetModules()
    vi.stubEnv('DEV', false)
    expect((await import('@/constants/firebase')).ORDERS_READY).toBe(true)
  })
  it.each([['la vraie base', FIREBASE_CONFIG], ['rien', undefined]])('ouvre %s hors développement, sans émulateur', async (_, config) => {
    vi.resetModules()
    vi.stubEnv('DEV', false)
    vi.doMock('@/constants/firebase', () => ({ FIREBASE_CONFIG: config }))
    const { firebase } = await import('@/helpers/firebase')
    const before = fake.emulators
    firebase()
    expect(fake.opened.at(-1)).toEqual(config ?? {})
    expect(fake.emulators).toBe(before)
    vi.doUnmock('@/constants/firebase')
  })
})

describe('état gardé', () => {
  it('survit à un rechargement', async () => {
    const { result } = renderHook(() => useStored('essai', 1))
    await change(() => result.current[1](7))
    expect(renderHook(() => useStored('essai', 1)).result.current[0]).toBe(7)
  })
  it('repart du départ si c’est illisible, et marche sans stockage', () => {
    localStorage.setItem('casse', '{')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('plein') })
    expect(renderHook(() => useStored('casse', 'départ')).result.current[0]).toBe('départ')
  })
  it('rafraîchit l’heure', async () => {
    vi.useFakeTimers({ now: 1000 })
    const { result, unmount } = renderHook(() => useNow(500))
    await change(() => vi.advanceTimersByTime(500))
    expect(result.current).toBe(1500)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
