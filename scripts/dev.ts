/* npm run dev: database locale senza Docker, clienti di esempio e Nuxt. */
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { PGLiteSocketServer } from '@electric-sql/pglite-socket'

mkdirSync('.dati/db', { recursive: true })
const db = await PGlite.create('.dati/db')
const server = new PGLiteSocketServer({ db, port: 5433, host: '127.0.0.1', maxConnections: 20 })
await server.start()

const cliente = (...args: string[]) => new Promise<number>((resolve) => {
  spawn('npx', ['tsx', 'scripts/cliente.ts', ...args], { stdio: 'inherit' }).on('exit', code => resolve(code ?? 1))
})
if (await cliente('migra')) process.exit(1)

const demos = readdirSync('clienti').filter(name => name.startsWith('demo-') && existsSync(`clienti/${name}/cliente.json`))
const { rows } = await db.query<{ slug: string }>('select slug from restaurants')
for (const slug of demos.filter(slug => !rows.some(row => row.slug === slug))) {
  await cliente('crea', slug)
  await cliente('accesso', slug, 'demo@example.com')
}
console.log(`\n${demos.map(slug => `  http://${slug}.localhost:3000`).join('\n')}\n`)

const nuxt = spawn('npx', ['nuxt', 'dev', ...process.argv.slice(2)], { stdio: 'inherit' })
nuxt.on('exit', async (code) => {
  await server.stop()
  await db.close()
  process.exit(code ?? 0)
})
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => nuxt.kill(signal))
