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

**Pezzi pronti:** `<MenuPhoto>` per le foto, `useActiveSection` per la sezione in lettura, `formatPrice`, `ALLERGENS`, `TAGS`.

**Deve reggere anche:** nessuna foto, nessun logo, nomi lunghi, 30 sezioni, piatto senza prezzo o con sei, piatto esaurito, allergeni non indicati (`null`: "chiedi al personale"), menu vuoto, sfondo scuro. Provalo con i colori di almeno due clienti, a 320, 390 e 1440 px.
