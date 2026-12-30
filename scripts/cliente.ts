/* Gestione dei clienti da riga di comando. Guida: docs/nuovo-cliente.md */
import { join } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { asc } from 'drizzle-orm'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import type { Db } from '../server/db/client'
import { connect } from '../server/db/client'
import { restaurants } from '../server/db/schema'
import { ClientError, createClient, grantAccess, importPhotos, readClient, recreateDemo, setPlan, setStatus, updateLook } from '../server/services/clients'

const HELP = `Uso: npm run cliente -- <comando>

  controlla <nome>          controlla clienti/<nome>/cliente.json senza salvare nulla
  crea <nome>               crea il cliente in bozza
  accesso <nome> <email>    crea le credenziali dell'admin, o cambia la password
  accesso <nome> <email> --scegli   come sopra, ma chiede la password scelta con il proprietario
  operatore <email>         crea il nostro accesso, valido nell'admin di tutti i clienti
  pubblica <nome>           mette online il menu
  sospendi <nome>           spegne menu e admin, senza cancellare nulla
  rifai <demo>              ricrea una demo dalla scheda aggiornata; non vale per i clienti veri
  foto <nome> <cartella>    copia le foto originali in clienti/<nome>/foto, ridotte e in WebP
  aspetto <nome>            riporta sul sito template, colori e font della scheda
  pacchetto <nome> <pacchetto>      assaggio, degustazione o alla-carta: cambia la firma in fondo al menu
  elenco                    mostra i clienti
  migra                     aggiorna il database (in produzione parte da solo)`

const MIGRATIONS = process.env.MIGRATIONS_DIR ?? 'server/db/migrations'
const DATA_DIR = process.env.NUXT_DATA_DIR ?? '.dati'
const clientDir = (slug: string) => join('clienti', slug)

/** Chiesta a parte e non scritta nel comando, così non resta nella cronologia del terminale. */
async function askPassword(): Promise<string> {
  const terminal = createInterface({ input: process.stdin, output: process.stdout })
  try {
    return await terminal.question('Password scelta con il proprietario: ')
  }
  finally {
    terminal.close()
  }
}

async function run(db: Db, command: string, slug: string, email?: string, option?: string): Promise<string> {
  switch (command) {
    case 'crea':
      await createClient(db, DATA_DIR, slug, clientDir(slug))
      return `Creato "${slug}", in bozza.`
    case 'accesso': {
      if (!email || (option && option !== '--scegli')) throw new ClientError(HELP)
      if (option) {
        await grantAccess(db, slug, email, await askPassword())
        return `Accesso pronto per ${email}, con la password che hai scritto.`
      }
      const password = await grantAccess(db, slug, email)
      return `Accesso pronto per ${email}\nPassword: ${password}\nNon verrà mostrata di nuovo.`
    }
    case 'operatore': {
      const password = await grantAccess(db, null, slug)
      return `Accesso operatore pronto per ${slug}\nPassword: ${password}\nNon verrà mostrata di nuovo.`
    }
    case 'pubblica':
      await setStatus(db, slug, 'pubblicato')
      return `"${slug}" è online.`
    case 'sospendi':
      await setStatus(db, slug, 'sospeso')
      return `"${slug}" è sospeso.`
    case 'rifai':
      await recreateDemo(db, DATA_DIR, slug, clientDir(slug))
      return `"${slug}" rifatta dalla scheda.`
    case 'aspetto':
      await updateLook(db, DATA_DIR, slug, clientDir(slug))
      return `Aspetto di "${slug}" aggiornato.`
    case 'pacchetto':
      await setPlan(db, slug, email ?? '')
      return `"${slug}" ora è nel pacchetto ${email}.`
    default:
      throw new ClientError(HELP)
  }
}

async function main() {
  const [command = '', slug = '', email, option] = process.argv.slice(2)
  if (command === 'controlla' && slug) {
    await readClient(clientDir(slug))
    console.log(`La scheda di "${slug}" è a posto.`)
    return
  }
  if (command === 'foto' && slug && email) {
    const names = await importPhotos(email, clientDir(slug))
    console.log(`${names.length} foto in ${clientDir(slug)}/foto:\n${names.join('\n')}`)
    return
  }
  const withoutSlug = command === 'elenco' || command === 'migra'
  if (!command || (!slug && !withoutSlug)) throw new ClientError(HELP)
  const url = process.env.NUXT_DATABASE_URL ?? 'postgres://postgres:postgres@127.0.0.1:5433/postgres'
  const { db, close } = connect(url)
  try {
    if (command === 'migra') {
      await migrate(db as unknown as NodePgDatabase, { migrationsFolder: MIGRATIONS })
      console.log('Database aggiornato.')
    }
    else if (command === 'elenco') {
      const rows = await db.select().from(restaurants).orderBy(asc(restaurants.slug))
      console.table(rows.map(({ slug, name, status, plan, template }) => ({ slug, name, status, plan, template })))
    }
    else {
      console.log(await run(db, command, slug, email, option))
    }
  }
  finally {
    await close()
  }
}

main().catch((error) => {
  console.error(error instanceof ClientError ? error.message : error)
  process.exitCode = 1
})
