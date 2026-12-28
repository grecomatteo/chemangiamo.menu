import { existsSync, readdirSync } from 'node:fs'
import { cp, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { restaurants } from '../server/db/schema'
import { createClient, readClient, setPlan, setStatus } from '../server/services/clients'
import { findRestaurant, publicMenu } from '../server/services/restaurants'
import { testDb } from './db'

describe('schede nella cartella clienti', () => {
  it.each(readdirSync('clienti'))('%s è valida', async (slug) => {
    await expect(readClient(join('clienti', slug))).resolves.toBeTruthy()
  })
})

describe('creazione di un cliente', () => {
  let ctx: Awaited<ReturnType<typeof testDb>>
  beforeAll(async () => {
    ctx = await testDb()
  })
  afterAll(() => ctx.close())

  it('dalla scheda al menu pubblico, con la foto', async () => {
    await createClient(ctx.db, ctx.dataDir, 'pizzeria', 'clienti/demo-pizzeria')
    const menu = await publicMenu(ctx.db, (await findRestaurant(ctx.db, 'pizzeria'))!)
    expect(menu.draft).toBe(true)
    expect(menu.sections.map(section => section.name)).toEqual(['Fritti', 'Pizze classiche', 'Pizze speciali', 'Bevande', 'Caffetteria'])
    expect(menu.sections[1]!.items[1]!.prices).toEqual([{ label: 'Normale', cents: 700 }, { label: 'Maxi', cents: 1300 }])
    expect(menu.sections[2]!.items[1]!.allergens).toBeNull()
    const photo = menu.sections[4]!.items[0]!.photo!
    for (const width of [480, 960, 1600]) expect(existsSync(join(ctx.dataDir, 'foto', `${photo.id}-${width}.webp`))).toBe(true)
    await setStatus(ctx.db, 'pizzeria', 'pubblicato')
    expect((await findRestaurant(ctx.db, 'pizzeria'))!.status).toBe('pubblicato')
  })

  it('la firma segue il pacchetto', async () => {
    const signature = async () => (await publicMenu(ctx.db, (await findRestaurant(ctx.db, 'pizzeria'))!)).signature
    expect(await signature()).toBe('fascia')
    await setPlan(ctx.db, 'pizzeria', 'alla-carta')
    expect(await signature()).toBe('firma')
    await expect(setPlan(ctx.db, 'pizzeria', 'gratis')).rejects.toThrow('Pacchetti')
  })

  it('non sovrascrive un cliente esistente e non lascia dati a metà', async () => {
    await expect(createClient(ctx.db, ctx.dataDir, 'pizzeria', 'clienti/demo-osteria')).rejects.toThrow('esiste già')
    const broken = await mkdtemp(join(tmpdir(), 'cliente-'))
    await cp('clienti/demo-pizzeria', broken, { recursive: true })
    await writeFile(join(broken, 'foto/caffe.png'), 'non è una foto')
    await expect(createClient(ctx.db, ctx.dataDir, 'rotto', broken)).rejects.toThrow('foto')
    expect(await ctx.db.select().from(restaurants)).toHaveLength(1)
  })
})
