# Che Mangiamo

Menu digitali per ristoranti. Una sola app serve tutti i clienti: `pizzeria.chemangiamo.menu` mostra il menu della pizzeria e `pizzeria.chemangiamo.menu/admin` permette al ristoratore di aggiornarlo.

## Avvio

Serve Node 22.22 o più recente. Il database locale è incluso, senza Docker.

```sh
npm install
npm run dev
```

Il comando crea i clienti di prova (`clienti/demo-*`) e stampa indirizzi e password. Per esempio <http://demo-pizzeria.localhost:3000>. I dati locali stanno in `.dati`: per ripartire da zero, cancella quella cartella.

| Comando | Cosa fa |
| --- | --- |
| `npm run verify` | Tutti i controlli: stile, tipi, test, build, prova via HTTP. Verde prima di ogni push |
| `npm run cliente` | Crea e gestisce i clienti. Senza argomenti mostra l'elenco dei comandi |
| `npm run migrazione -- --name <nome>` | Dopo una modifica a `server/db/schema.ts`, scrive la migrazione |

## Com'è fatto

Nuxt 4 e TypeScript, PostgreSQL con Drizzle, CSS semplice, Docker.

| Cartella | Contenuto |
| --- | --- |
| `clienti/<nome>/` | Scheda di partenza di un cliente: dati, tema, menu, foto |
| `app/templates/<nome>/` | I template: `Cover.vue` (copertina) e `Menu.vue` |
| `app/pages/admin`, `app/components/admin` | L'admin del ristoratore |
| `shared/` | Regole comuni a server e browser: tipi, controlli sui dati, tema, font, allergeni, prezzi |
| `public/admin-sw.js`, `server/routes/admin`, `server/routes/icona` | L'admin installabile sul telefono, con nome e icona del locale |
| `server/services/` | La logica: menu, accessi, foto, creazione clienti |
| `server/api/` | API sottili che chiamano i servizi |
| `app/assets/tokens.css` | Colori, font e misure di Che Mangiamo, per landing e admin |
| `public/marchio/`, `marchio/` | Logo e icone di Che Mangiamo, il disegno da cui nascono e le immagini per i social |
| `social/` | Post, caroselli e video verticali fatti con il codice, personaggi e voci compresi. Sono bozze: `node social/crea.mjs` le rifà, come spiegato in cima al file. Le scene in 3D stanno in `social/mondo/` e si girano come spiegato in [docs/social.md](docs/social.md#come-si-gira-un-video-in-3d) |
| `deploy/` | File per la VPS |

Come viaggia una richiesta: `server/middleware/tenant.ts` legge il sottodominio e trova il ristorante. Da lì in poi ogni lettura e scrittura usa quel ristorante, mai un id arrivato dal browser. Le API dell'admin si scrivono solo con `defineAdminHandler`, che controlla ristorante, provenienza e accesso.

## Guide

- [Aggiungere un cliente](docs/nuovo-cliente.md)
- [Aggiungere un template](docs/nuovo-template.md)
- [Design system: colori, testi, componenti, movimento](docs/design-system.md)
- [Marchio: logo, tono, social e stampa](docs/marchio.md)
- [Social: scelte confermate per Instagram e TikTok](docs/social.md)
- [VPS, tunnel Cloudflare e aggiornamenti](docs/vps.md)
- [Piano](docs/piano.md) e [decisioni](docs/decisioni.md)
