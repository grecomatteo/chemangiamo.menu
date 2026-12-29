/* Prova il server già costruito, attraverso HTTP, come farebbe un browser o chi prova a forzarlo. */
import type { ChildProcess } from 'node:child_process'
import { spawn } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { request } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PGlite } from '@electric-sql/pglite'
import { PGLiteSocketServer } from '@electric-sql/pglite-socket'
import { migrate } from 'drizzle-orm/pglite/migrator'
import { drizzle } from 'drizzle-orm/pglite'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { Db } from '../server/db/client'
import * as schema from '../server/db/schema'
import { createClient, grantAccess, setStatus } from '../server/services/clients'

const PORT = 3456
const DB_PORT = 5456
const HOST = 'mio.menu.test'
let client: PGlite
let socket: PGLiteSocketServer
let server: ChildProcess
let dataDir: string
let password: string

interface Options { host?: string, method?: string, body?: unknown, raw?: Buffer, headers?: Record<string, string> }
function call(path: string, { host = HOST, method = 'GET', body, raw, headers = {} }: Options = {}) {
  const payload = raw ?? (body === undefined ? undefined : Buffer.from(JSON.stringify(body)))
  return new Promise<{ status: number, headers: Record<string, string | string[] | undefined>, text: string }>((resolve, reject) => {
    const req = request({
      port: PORT, path, method, host: '127.0.0.1',
      headers: {
        host,
        ...(method === 'GET' ? {} : { 'origin': `https://${host}`, 'content-type': 'application/json', 'content-length': String(payload?.length ?? 0) }),
        ...headers,
      },
    }, (res) => {
      let text = ''
      res.on('data', chunk => text += chunk).on('end', () => resolve({ status: res.statusCode!, headers: res.headers, text }))
    })
    req.on('error', reject)
    req.end(payload)
  })
}
async function logIn(host = HOST) {
  const response = await call('/api/admin/accesso', { host, method: 'POST', body: { email: 'gino@example.com', password } })
  return String(response.headers['set-cookie']).split(';')[0]!
}

beforeAll(async () => {
  dataDir = await mkdtemp(join(tmpdir(), 'http-'))
  client = await PGlite.create()
  const db = drizzle(client, { schema })
  await migrate(db, { migrationsFolder: 'server/db/migrations' })
  for (const slug of ['mio', 'altro', 'spento']) await createClient(db as unknown as Db, dataDir, slug, 'clienti/demo-pizzeria')
  await createClient(db as unknown as Db, dataDir, 'demo-uno', 'clienti/demo-pizzeria')
  for (const slug of ['altro', 'demo-uno']) await setStatus(db as unknown as Db, slug, 'pubblicato')
  await setStatus(db as unknown as Db, 'spento', 'sospeso')
  password = await grantAccess(db as unknown as Db, 'mio', 'gino@example.com')
  socket = new PGLiteSocketServer({ db: client, port: DB_PORT, host: '127.0.0.1', maxConnections: 20 })
  await socket.start()
  server = spawn('node', ['.output/server/index.mjs'], {
    env: {
      ...process.env, PORT: String(PORT), NUXT_ROOT_DOMAIN: 'menu.test', NUXT_DATA_DIR: dataDir,
      NUXT_DATABASE_URL: `postgres://postgres:postgres@127.0.0.1:${DB_PORT}/postgres`,
    },
    stdio: ['ignore', 'ignore', 'inherit'],
  })
  await vi.waitFor(async () => expect((await call('/api/stato')).status).toBe(200), { timeout: 20_000, interval: 200 })
})
afterAll(async () => {
  server?.kill()
  await socket?.stop()
  await client?.close()
  await rm(dataDir, { recursive: true, force: true })
})

describe('siti', () => {
  it('ogni sottodominio mostra il sito giusto', async () => {
    expect((await call('/menu')).text).toContain('Margherita')
    expect((await call('/menu')).text).toContain('href="/icona/48.png"')
    const preview = /content="http:\/\/mio\.menu\.test(\/anteprima\.jpg\?v=\w+)"/.exec((await call('/menu')).text)?.[1]
    expect((await call(preview!)).headers['content-type']).toBe('image/jpeg')
    expect((await call('/anteprima.jpg', { host: 'menu.test' })).status).toBe(404)
    expect((await call('/menu')).text).toContain('href="http://menu.test/"')
    expect((await call('/', { host: 'menu.test' })).status).toBe(200)
    expect((await call('/clienti', { host: 'menu.test' })).text).toContain('http://demo-cornicetto.menu.test')
    expect((await call('/clienti')).status).toBe(404)
    expect((await call('/template', { host: 'menu.test' })).text).toContain('http://demo-brinami.menu.test')
    expect((await call('/template')).status).toBe(404)
    // Un indirizzo sbagliato resta nello stile del locale, tutto il resto è di Che Mangiamo.
    expect((await call('/prova')).text).toContain('href="/menu"')
    expect((await call('/', { host: 'nessuno.menu.test' })).text).toContain('Menu non trovato')
    expect((await call('/', { host: 'spento.menu.test' })).text).toContain('Menu in pausa')
    expect((await call('/menu', { host: 'menu.test' })).status).toBe(404)
    expect((await call('/admin/accesso', { host: 'menu.test' })).status).toBe(404)
    expect((await call('/', { host: 'nessuno.menu.test' })).status).toBe(404)
    expect((await call('/', { host: 'spento.menu.test' })).status).toBe(410)
    expect((await call('/api/menu', { host: 'spento.menu.test' })).status).toBe(404)
  })

  it('i motori di ricerca trovano solo i menu pubblicati', async () => {
    const host = 'altro.menu.test'
    const menu = (await call('/menu', { host })).text
    expect(menu).not.toContain('noindex')
    expect(menu).toContain(`rel="canonical" href="http://${host}/menu"`)
    const data = JSON.parse(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/.exec(menu)![1]!)
    expect(data).toMatchObject({ '@type': 'Menu', 'url': `http://${host}/menu` })
    expect(JSON.stringify(data)).toContain('Margherita')
    expect((await call('/robots.txt', { host })).text).toContain(`Sitemap: http://${host}/sitemap.xml`)
    expect((await call('/sitemap.xml', { host })).text).toContain(`<loc>http://${host}/menu</loc>`)
    // Bozza, demo anche se pubblicata, e sito generale prima del lancio.
    for (const [hidden, page] of [[HOST, '/menu'], ['demo-uno.menu.test', '/menu'], ['menu.test', '/'], ['menu.test', '/clienti']] as const) {
      expect((await call(page, { host: hidden })).text, hidden + page).toContain('content="noindex"')
      expect((await call('/robots.txt', { host: hidden })).text).not.toContain('Sitemap')
      expect((await call('/sitemap.xml', { host: hidden })).status).toBe(404)
    }
  })

  it('www porta all’indirizzo senza www', async () => {
    const response = await call('/clienti?da=qr', { host: 'www.menu.test' })
    expect(response.status).toBe(301)
    expect(response.headers.location).toBe('http://menu.test/clienti?da=qr')
  })

  it('serve solo foto e font', async () => {
    const photo = /\/media\/foto\/[\w-]+\.webp/.exec((await call('/menu')).text)![0]
    expect((await call(photo)).headers['content-type']).toBe('image/webp')
    for (const path of ['/media/../package.json', '/media/foto/..%2f..%2fpackage.json', '/media/foto/x.webp']) {
      expect((await call(path)).status).toBe(404)
    }
  })
})

describe('app dell’admin', () => {
  it('nome e icona sono del locale, e vale solo per /admin', async () => {
    const manifest = JSON.parse((await call('/admin/app.webmanifest')).text)
    expect(manifest).toMatchObject({ start_url: '/admin', scope: '/admin', display: 'standalone' })
    expect((await call('/menu')).text).toContain(manifest.name)
    for (const { src } of manifest.icons) expect((await call(src)).headers['content-type']).toBe('image/png')
    expect((await call('/icona/9999.png')).status).toBe(404)
    for (const host of ['menu.test', 'spento.menu.test']) {
      expect((await call('/admin/app.webmanifest', { host })).status).toBe(404)
      expect((await call('/icona/192.png', { host })).status).toBe(404)
    }
    expect((await call('/menu')).text).not.toContain('app.webmanifest')
    expect((await call('/admin/accesso')).text).toContain('app.webmanifest')
  })

  it('menu e admin non restano nella memoria del browser', async () => {
    for (const path of ['/', '/menu', '/admin', '/admin/accesso']) {
      expect((await call(path)).headers['cache-control'], path).toBe('no-store')
    }
  })
})

describe('admin', () => {
  /** Ogni file in server/api/admin, tranne accesso e uscita. Un'API nuova entra nel controllo da sola. */
  const routes = readdirSync('server/api/admin', { recursive: true, encoding: 'utf8' })
    .map(file => /^(.*)\.(get|post|put|delete)\.ts$/.exec(file))
    .filter(match => match !== null)
    .map(match => ({ path: match[1]!.replace(/\/?index$/, '').replace('[id]', crypto.randomUUID()), method: match[2]!.toUpperCase() }))
    .filter(route => !['accesso', 'uscita'].includes(route.path))

  it('senza accesso ogni API risponde 401', async () => {
    expect(routes.length).toBeGreaterThan(10)
    for (const { path, method } of routes) {
      const response = await call(`/api/admin/${path}`, { method, ...(method === 'GET' ? {} : { body: {} }) })
      expect(response.status, `${method} ${path}`).toBe(401)
    }
  })

  it('il cookie è protetto e non vale su un altro ristorante', async () => {
    const response = await call('/api/admin/accesso', { method: 'POST', body: { email: 'GINO@example.com', password } })
    expect(String(response.headers['set-cookie'])).toMatch(/^__Host-sessione=.+HttpOnly.*Secure.*SameSite=Lax/)
    const cookie = String(response.headers['set-cookie']).split(';')[0]!
    expect((await call('/api/admin/menu', { headers: { cookie } })).status).toBe(200)
    expect((await call('/admin', { headers: { cookie } })).text).toContain('Marinara')
    expect((await call('/admin')).status).toBe(302)
    expect((await call('/api/admin/menu', { host: 'altro.menu.test', headers: { cookie } })).status).toBe(401)
  })

  it('rifiuta richieste da altri siti, dati sbagliati e corpi troppo grandi', async () => {
    const cookie = await logIn()
    const section = { name: 'Nuova', description: '', visible: true }
    const post = (extra: Options) => call('/api/admin/sezioni', { method: 'POST', body: section, ...extra, headers: { cookie, ...extra.headers } })
    expect((await post({ headers: { origin: 'https://altro.menu.test' } })).status).toBe(403)
    expect((await post({ headers: { origin: 'null' } })).status).toBe(403)
    expect((await post({ body: { ...section, restaurantId: crypto.randomUUID() } })).status).toBe(422)
    expect((await post({ body: { ...section, name: 'x'.repeat(200_000) } })).status).toBe(413)
    expect((await post({})).status).toBe(200)
    expect((await call('/menu')).text).not.toContain('Nuova')
    const fake = await call('/api/admin/foto', { method: 'POST', raw: Buffer.from('<script>'), headers: { cookie } })
    expect(fake.status).toBe(422)
    expect(JSON.parse(fake.text).message).toContain('JPG')
  })

  it('blocca chi prova troppe password, senza bloccare gli altri', async () => {
    const attempt = (address: string) => call('/api/admin/accesso', {
      method: 'POST', body: { email: 'gino@example.com', password: 'sbagliata' }, headers: { 'x-forwarded-for': `1.1.1.1, ${address}` },
    })
    const statuses: number[] = []
    for (let i = 0; i < 11; i++) statuses.push((await attempt('9.9.9.9')).status)
    expect(statuses).toEqual([...Array(10).fill(401), 429])
    expect((await attempt('8.8.8.8')).status).toBe(401)
  })
})
