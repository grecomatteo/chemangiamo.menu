# Aggiungere un template

1. Copia `app/templates/base` in `app/templates/<nome>`, con i due file `Cover.vue` e `Menu.vue`.
2. Aggiungi il nome a `TEMPLATE_KEYS` in `shared/theme.ts`.
3. Aggiungi la voce in `app/templates/index.ts`.
4. Crea un cliente di prova `clienti/demo-<nome>` che lo usa.

I due file ricevono solo `menu: PublicMenu` (`shared/types.ts`). Un template non chiama API e non conosce nessun cliente per nome.

**Colori e font** arrivano dal cliente come variabili CSS, già sulla pagina:

| Variabile | Uso |
| --- | --- |
| `--bg`, `--text` | Sfondo e testo |
| `--accent`, `--on-accent` | Fondo colorato e testo sopra |
| `--accent-text` | Accento usato per scrivere, sempre leggibile |
| `--muted`, `--line` | Testo secondario e linee |
| `--font-heading`, `--font-body` | Titoli e testi |

Altre sfumature si ricavano con `color-mix()`, senza colori fissi.

**Pezzi pronti:** `<MenuPhoto>` per le foto, `searchSections` per la ricerca, `useActiveSection` per la sezione in lettura, `formatPrice`, `ALLERGENS`, `TAGS`.

**Deve reggere anche:** nessuna foto, nessun logo, nomi lunghi, 30 sezioni, piatto senza prezzo o con sei, piatto esaurito, allergeni non indicati (`null`: "chiedi al personale"), menu vuoto, sfondo scuro. Provalo con i colori di almeno due clienti, a 320, 390 e 1440 px.

## I template pronti

| Nome | Com'è | Adatto a | Demo |
| --- | --- | --- | --- |
| `base` | Elenco semplice | Punto di partenza per i nuovi | `demo-osteria` |
| `vetrina` | Griglia di schede con foto, barra delle categorie | Menu lunghi, anche con poche foto | `demo-hamburgeria` |
| `storie` | Categorie come storie, poi un piatto per schermata da scorrere come i reel | Locali con foto di quasi tutti i piatti | `demo-due-fratelli` |

In `storie` i piatti senza foto stanno insieme in un elenco, in fondo alla loro categoria. Una categoria tutta senza foto, per esempio le bibite, è solo un elenco. Vanno bene foto verticali e orizzontali, meglio con il lato corto da almeno 1000 px: occupano tutta la larghezza del telefono.
