# Aggiungere un template

## Solo un cliente o tutti?

Il codice di un template è condiviso: una modifica in `app/templates/<nome>` arriva a **tutti** i clienti che lo usano.

| Cosa cambia | Dove si fa | Chi lo vede |
| --- | --- | --- |
| Colori, font, logo, foto, testi | Scheda del cliente o suo admin | Solo quel cliente |
| Struttura, per un solo cliente | Copia del template con un nome proprio, per esempio `vetrina-da-gino`, seguendo i passi qui sotto. Il template di partenza non si tocca | Solo quel cliente |
| Struttura, per tutti | Il template di base | Tutti quelli che lo usano |

**Se una modifica può valere per un cliente solo o per il template di base, chiedi a Matteo quale delle due**, a meno che l'abbia già detto lui. Mai condizioni sul nome del cliente dentro un template.

Una copia vive per conto suo: le migliorie fatte dopo al template di partenza non le arrivano. Per questo si copia solo quando colori, font e foto non bastano. I pezzi in comune (`app/components/MenuPhoto.vue`, `app/composables`, `app/utils`, `shared/`) restano condivisi anche con le copie.

## I passi

1. Copia `app/templates/base`, o il template da cui parti, in `app/templates/<nome>`, con `Cover.vue`, `Menu.vue` e i file che usano.
2. Aggiungi il nome a `TEMPLATE_KEYS` in `shared/theme.ts`.
3. Aggiungi la voce in `app/templates/index.ts`.
4. Crea un cliente di prova `clienti/demo-<nome>` che lo usa. Per una copia dedicata basta scrivere il nuovo nome in `template` nella scheda del cliente; se è già online, `cliente aspetto <cliente>`.

5. Per mostrarlo sulla landing e in `/template`: una voce in `styles` (`app/landing/content.ts`), almeno un tipo di locale a cui consigliarlo in `venues`, e le due schermate della demo in `public/landing`, 390 × 844 ridotte a 520 px. La demo ha nome e foto inventati o liberi, mai un locale vero senza consenso.

I due file ricevono solo `menu: PublicMenu` (`shared/types.ts`). Un template non chiama API e non conosce nessun cliente per nome.

**Colori e font** arrivano dal cliente come variabili CSS, già sulla pagina:

| Variabile | Uso |
| --- | --- |
| `--bg`, `--text` | Sfondo e testo |
| `--accent`, `--on-accent` | Fondo colorato e testo sopra |
| `--accent-text` | Accento usato per scrivere, sempre leggibile |
| `--muted`, `--line` | Testo secondario e linee |
| `--surface` | Fondo di schede e pulsanti, poco più chiaro dello sfondo |
| `--font-heading`, `--font-body` | Titoli e testi |

Altre sfumature si ricavano con `color-mix()`, senza colori fissi.

**Firma:** ogni `Menu.vue` finisce con `<MenuSignature :menu="menu" />`, dopo tutto il resto. Sceglie da sola tra fascia e firma in base al pacchetto (`shared/plans.ts`): nel template non serve nessuna condizione.

**Pezzi pronti:** `<MenuPhoto>` per le foto, `<MenuSheet>` per i pannelli dal basso, `<MenuItemInfo>` per la scheda di un piatto con gli allergeni, `<MenuIndex>` per tutto il menu con la ricerca, `useSectionNav` per la barra delle categorie, `useSideScroll` per le schermate che scorrono di lato, `fitLines` per i titoli che riempiono la riga (`shared/lettering.ts`), `searchSections`, `formatPrice`, `ALLERGENS`, `TAGS`.

**Forma delle foto:** `photo.shape` dice se è `piena` (normale), `ritaglio` (senza sfondo) o `tonda` (ritaglio di un piatto rotondo visto dall'alto). La riconosce il server al caricamento.

**Deve reggere anche:** nessuna foto, nessun logo, nomi lunghi, 30 sezioni, piatto senza prezzo o con sei, piatto esaurito, allergeni non indicati (`null`: "chiedi al personale"), menu vuoto, sfondo scuro. Provalo con i colori di almeno due clienti, a 320, 390 e 1440 px, e guardalo anche dopo `npm run build`: i fogli di stile possono arrivare in un altro ordine e, a parità di selettore, vince l'ultimo.

## I template pronti

| Nome | Com'è | Adatto a | Demo |
| --- | --- | --- | --- |
| `base` | Elenco semplice | Punto di partenza per i nuovi | `demo-osteria` |
| `vetrina` | Griglia di schede con foto, barra delle categorie | Menu lunghi, anche con poche foto | `demo-hamburgeria` |
| `storie` | Categorie come storie, poi un piatto per schermata da scorrere come i reel | Locali con foto di quasi tutti i piatti | `demo-brinami`, `demo-due-fratelli` |
| `tinte` | Ogni piatto su un colore pieno, nome enorme, foto che esce dal bordo | Pizzerie, hamburgerie, pub, gelaterie; anche con foto normali | `demo-sottosopra` |
| `giostra` | Un piatto gigante per schermata, da scorrere di lato su un bancone a scacchi | Hamburgerie e street food con 10-20 piatti con foto | `demo-mordilungo` |
| `divisori` | Ogni categoria è un foglio colorato, con le linguette in basso sotto il pollice | Ristoranti e bar con menu lunghi e tanti vini, con o senza foto | `demo-pinnagialla` |
| `manifesto` | Solo lettere e due colori, titoli larghi quanto lo schermo, descrizione al tocco | Wine bar e cocktail bar, anche senza foto | `demo-tirabuio` |

In `storie` i piatti senza foto stanno insieme in un elenco, in fondo alla loro categoria. Una categoria tutta senza foto, per esempio le bibite, è solo un elenco. Sul telefono il piatto sta al centro, sopra il testo, con qualunque foto: quelle orizzontali e quelle corte proseguono oltre i bordi con il loro riflesso sfocato, così non si taglia il piatto per riempire lo schermo. Una foto in 9:16 (larga al massimo 0,6 volte l'altezza) riempie invece tutto lo schermo, nitida, come una storia: sui telefoni lunghi si perde un po' ai lati, quindi il piatto va al centro. Sopra le foto i testi sono bianchi e il colore del locale non le copre: si vede in copertina, negli elenchi e sul computer. Il formato da chiedere ai locali è in [nuovo-cliente.md](nuovo-cliente.md#foto-da-chiedere-o-da-scattare).

In `tinte` ogni piatto con foto è un campo di colore; gli altri della stessa categoria stanno in un elenco. I colori sono accento e sfondo del locale più tre tinte da tavola lontane dall'accento (`shared/palette.ts`). Se il locale ha già i suoi, da 4 a 6, si scrivono in `theme.colors.fields`. Il testo sopra è leggibile con qualunque colore. I piatti senza sfondo escono dal bordo, quelli tondi girano mentre si scorre, le foto normali entrano in un cerchio.

In `giostra` si scorre di lato: una schermata per ogni piatto con foto, poi una con l'elenco dei piatti senza foto della categoria. "Vedi tutti" apre il menu intero. Il bancone usa sfondo e testo del locale al contrario, gli scacchi l'accento: serve uno sfondo pieno e deciso. Oltre 20-25 foto diventa lungo da sfogliare: meglio `vetrina` o `tinte`.

In `divisori` ogni categoria è un foglio che scorre in su e in giù; di lato, o con le linguette, si cambia foglio. I colori sono l'accento del locale e quattro tinte lontane dall'accento (`dividerColors` in `shared/palette.ts`), oppure quelli in `theme.colors.fields`. Un accento scuro o pieno viene meglio di uno pastello, perché apre il menu.

`manifesto` usa solo `background` e `text`, che si scambiano di blocco in blocco: servono due colori di carattere, molto diversi tra loro. Un nome lungo di una parola sola va su due righe sul telefono. Le foto, se ci sono, si vedono aprendo il piatto, stampate con i due colori.

**Colori di `storie`.** Due combinazioni approvate, da copiare in `theme.colors`:

| Combinazione | `background` | `text` | `accent` | Quando |
|---|---|---|---|---|
| Colore pieno (rosso) | `#64111a` | `#fffaf3` | `#ffe3c2` | Il logo ha un colore forte che sta bene anche come sfondo |
| Chiaro | `#fffdfa` | `#241513` | `#c8232c` | Logo su fondo bianco, marchio leggero o con più colori, foto molto scure |

Al posto del rosso metti il colore del logo: scuro e poco acceso, perché accanto ci sono già i colori forti delle foto. Nel chiaro il colore del logo va in `accent`.
