# Design system

Come sono fatte le pagine di Che Mangiamo. Logo, tono e immagini per i social stanno in [marchio.md](marchio.md).

## Tre mondi

| Dove | Aspetto | File |
| --- | --- | --- |
| Landing, `/clienti`, `/template`, pagine di errore | Un cartello: giallo pieno, lettere enormi | `app/landing/brand.css`, `app/components/landing` |
| Admin | Uno strumento: fondo neutro, giallo con misura | `app/assets/admin.css`, `app/components/admin` |
| Menu dei clienti | Colori e font del locale, mai i nostri | `app/templates`, regole in [nuovo-template.md](nuovo-template.md) |

Landing e admin prendono i valori comuni da **`app/assets/tokens.css`**. Un colore, un raggio o un font si cambia lì, non nei componenti. Se serve un valore nuovo in due posti, diventa una variabile.

## Colori

| Variabile | Valore | Uso |
| --- | --- | --- |
| `--brand` | `#FFCD12` | Fondi pieni. Testo solo sopra `--ink` |
| `--ink` | `#15120E` | Testo, bordi, pulsante principale, fasce scure |
| `--paper`, `--surface` | `#FFFFFF` | Sezioni da leggere, campi e riquadri |
| `--page` | `#F5F4F1` | Fondo dell'admin |
| `--muted` | `#625D54` | Testo secondario su chiaro |
| `--on-ink`, `--on-ink-muted` | `#FFFFFF`, `#D9D4CA` | Testo e testo secondario su `--ink` |
| `--line`, `--field-line` | `#D8D4CB`, `#8A8479` | Separatori; bordo dei campi nell'admin |
| `--ok`, `--danger` | `#1A7446`, `#B3170B` | Riuscito; errore ed eliminazione |
| `--danger-on-brand` | `#8F1108` | Errore scritto sul giallo |
| `--warn-bg`, `--warn-ink` | `#FDF0CF`, `#5E4300` | Avvisi |

- Mai testo o icone gialle su bianco: il contrasto è 1,5. Nero su giallo è 12,4.
- Il colore non è mai l'unico segnale: un errore ha anche la sua frase, un piatto esaurito ha la scritta.
- Nella landing le sezioni alternano giallo, bianco e nero a tutta larghezza. Niente sfumature, ombre o fondi grigi.

## Caratteri

| Ruolo | Landing | Admin |
| --- | --- | --- |
| Titoli grandi | `BlockText`, righe piene come il logo | `--font-block` solo nell'accesso e nel menu ancora vuoto |
| Titoli | `--font-block`, `font-stretch: 130%` | Hanken Grotesk 700: `--text-xl` per la pagina, `--text-l` per le sezioni |
| Frase sotto il titolo | `.lead`, da 20 a 26 px, peso 350 | `--text-m` |
| Testo | 17 px, peso 400 | `--text-m`, 16 px |
| Pulsanti ed etichette | Peso 600 | Peso 600 |
| Note | 15 px | `--text-s`, 14 px |

I campi hanno sempre testo da almeno 16 px: sotto, iPhone ingrandisce la pagina. `--font-block` serve per poche parole: mai per frasi, dati, campi o nomi dei piatti.

## Spazi, angoli, misure

- Spazi a passi di 4: 4, 8, 12, 16, 24, 32, 48. Tra le sezioni della landing `--gap`, tra due colonne `--column-gap`, ai bordi `--edge`.
- Angoli: `--radius-s` 8 px per pulsanti e campi dell'admin, `--radius-m` 12 px per i riquadri e per i pulsanti della landing. Le fasce a tutta larghezza sono squadrate.
- Bordi pieni da 2 px `--ink` nella landing, da 1 px nell'admin.
- Tutto ciò che si tocca è alto almeno 44 px, 54 nella landing.
- Si parte dal telefono. La landing passa a due colonne a 900 px, il contenuto si ferma a 1240 px. Controlli a 320, 390 e 1440 px.

## Pezzi pronti

| Pezzo | Dove | Quando |
| --- | --- | --- |
| `<LandingBlockText :lines="['SI PARTE','COSÌ']" />` | `app/components/landing/BlockText.vue` | Titoli composti come il logo. `height` è l'altezza di una riga rispetto alla larghezza |
| `.button`, `.button.light` | `brand.css` | Azione principale, piena; secondaria, solo bordo |
| `signLines(nome)` | `app/landing/sign.ts` | Divide il nome di un locale in righe per `BlockText` |
| `useLandingHead(titolo, descrizione)` | `app/composables` | Titolo, icone, anteprima dei link di una pagina nostra |
| `.btn`, `.field`, `.input`, `.chip`, `.card`, `.notice`, `.savebar` | `admin.css` | Pulsanti, campi, scelte, riquadri, avvisi e barra Salva dell'admin |
| `<AdminDialog>`, `<AdminSwitchField>`, `<AdminPasswordInput>` | `app/components/admin` | Finestre, interruttori, password che si può mostrare |
| `useUnsaved()` con `<AdminUnsavedDialog>` | `app/composables`, `app/components/admin` | Avviso prima di perdere modifiche non salvate |

Nell'admin il giallo pieno indica la cosa scelta: voce del menu, sezione, filtro. Una sola azione principale per schermata. Le icone sono di `@phosphor-icons/vue`, con un testo accanto o un `aria-label`.

Per una pagina nuova del sito: `<div class="landing">`, `import '~/landing/brand.css'`, `useLandingHead`, poi testata, sezioni e piede come in `ClientsPage.vue`.

## Movimento

- Si muovono le lettere: si allargano e trovano posto con `font-stretch` e `--ease`, in circa 0,7 secondi. È il gesto del marchio, il resto sta fermo.
- Risposte al tocco brevi, 0,15 secondi. Niente comparse in dissolvenza a ogni sezione, niente parallasse decorativa.
- Tutto sta dentro `@media (prefers-reduced-motion: no-preference)` e senza animazioni la pagina è completa.
- `onScroll()` scarica GSAP solo dove serve. Mai nei menu dei clienti.

## Foto

Piatti veri, luce naturale, inquadratura stretta. Nella landing si mostrano schermate vere dei menu dentro la sagoma di un telefono. Niente illustrazioni, 3D, mani finte o foto di repertorio con persone in posa.

## Prima di unire una modifica visibile

1. Usa le variabili: nessun colore scritto a mano, salvo dentro l'anteprima di un locale.
2. Si legge e si usa a 320, 390 e 1440 px, da tastiera e con le animazioni ridotte.
3. I testi seguono il tono in [marchio.md](marchio.md).
4. Se cambia una regola, cambia anche questa pagina.
