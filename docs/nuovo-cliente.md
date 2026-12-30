# Aggiungere un cliente

Non serve scrivere codice. Il nome della cartella diventa il sottodominio: minuscole, numeri e trattini, per esempio `da-gino`.

## I tre pacchetti

L'elenco completo, quello che legge il cliente, è in `plans` dentro `app/landing/content.ts`. Va rispettato voce per voce: se una promessa cambia, si aggiorna anche lì.

| | Assaggio | Degustazione | Alla carta |
| --- | --- | --- | --- |
| Piatti, allergeni e foto | Li carica il ristoratore, con **Incolla un menu intero** | Li carichiamo noi | Li carichiamo noi |
| Template | `vetrina` | uno di quelli [pronti](nuovo-template.md#i-template-pronti), a scelta sua | Copia dedicata, disegnata per lui |
| Colori e font | Una combinazione pronta | Quelli del locale | Quelli del locale, anche con il suo font |
| Prova dell'admin insieme | No | Sì | Sì |

Il template `base` non ha la ricerca, promessa in tutti i pacchetti: non si usa per i clienti.

## 1. Raccogli il materiale

Logo, colori e font del marchio, una foto del locale, menu con prezzi, allergeni, orari, indirizzo, telefono, Instagram. Se manca qualcosa, lascialo fuori: foto e dettagli si aggiungono dopo dall'admin. **Gli allergeni non si deducono dagli ingredienti:** li indica il ristoratore. Se mancano, ometti il campo.

## 2. Scrivi la scheda

Crea `clienti/<nome>/cliente.json`. L'esempio più semplice è `clienti/demo-osteria`, quello con foto e logo è `clienti/demo-hamburgeria`.

```json
{
  "name": "Da Gino",
  "tagline": "Pesce fresco dal 1982.",
  "address": "Via Roma 1, Bari",
  "phone": "+39 080 000 0000",
  "hours": "Tutti i giorni 19:00 – 23:00",
  "instagram": "dagino",
  "coverCharge": "2,00",
  "logo": "foto/logo.png",
  "cover": "foto/sala.jpg",
  "plan": "assaggio",
  "template": "base",
  "theme": {
    "colors": { "background": "#ffffff", "text": "#1c1a19", "accent": "#c4281c" },
    "fonts": { "heading": "fraunces", "body": "hanken-grotesk" }
  },
  "sections": [
    {
      "name": "Bevande",
      "items": [
        { "name": "Primitivo", "prices": [{ "label": "Calice", "price": "5,00" }, { "label": "Bottiglia", "price": "24,00" }], "allergens": ["solfiti"] },
        { "name": "Acqua", "price": "2,50", "allergens": [] }
      ]
    }
  ]
}
```

- **Obbligatori:** `name`, `plan`, `template`, `theme`, `sections` (anche vuoto, `[]`).
- **Pacchetto** (`plan`): `assaggio`, `degustazione` o `alla-carta`. Decide la nostra firma in fondo al menu: **Assaggio ha la fascia gialla**, più visibile; **Degustazione e Alla carta hanno la firma**, una riga con il logo. Lo scegliamo noi: il ristoratore non lo vede e non lo cambia dall'admin. Se non sai quale ha comprato, chiedi a Matteo.
- **Template:** i nomi in `TEMPLATE_KEYS`, in `shared/theme.ts`.
- **Solo suoi:** colori, font, logo e foto valgono per questo cliente e non toccano gli altri. Se gli serve una struttura diversa, non si modifica il template: si fa una copia dedicata. Regola completa in [nuovo-template.md](nuovo-template.md#solo-un-cliente-o-tutti).
- **Colori:** testo e sfondo devono avere contrasto almeno 7:1. L'accento può essere qualsiasi colore del marchio.
- **Font:** si parte da quelli del template (guarda la sua demo) e si cambiano solo quando lo dice Matteo. Un nome da `shared/fonts.ts`, oppure il font del cliente: metti il `.woff2` in `clienti/<nome>/font/` e scrivi `{ "name": "Nome Font", "file": "font/nome.woff2" }`. Solo con licenza web; se manca, scegli il più simile in elenco.
- **Piatto:** `name`, e se servono `description`, `price` oppure `prices`, `allergens`, `tags`, `photo`. I valori ammessi sono in `shared/allergens.ts`. `[]` significa "nessun allergene".
- **Foto:** JPG, PNG o WebP dentro la cartella del cliente, meglio sotto i 2000 px. Formato ideale: [foto da chiedere o da scattare](#foto-da-chiedere-o-da-scattare).

**Scorciatoia:** lascia `"sections": []`, crea il cliente ed entra in `/admin`. Con **Incolla un menu intero** si inseriscono categorie, piatti e prezzi copiandoli da un PDF o da Word, anche con più prezzi sulla stessa riga (`Birra 33 cl 3,00 - 66 cl 5,00`). Le foto si aggiungono dopo, da noi o dal ristoratore.

### Foto da chiedere o da scattare

- **Verticali, 9:16 per `storie`, 3:4 o 9:16 per gli altri**, almeno 1080 px di larghezza. Con il telefono dritto e la fotocamera normale va già bene.
- **Piatto intero al centro**, con un po' di tavolo intorno: i bordi possono finire tagliati.
- **Luce naturale**, vicino a una finestra, senza flash. Stesso tavolo e stessa angolazione per tutti i piatti.
- **Niente scritte, loghi o cornici** sopra la foto.
- **File originali**, non quelli ricevuti in chat su WhatsApp, che sono compressi. Si possono mandare come documento.

Nel template `storie` le foto verticali rendono molto di più, e in 9:16 riempiono tutto lo schermo senza sfumature, come in `demo-brinami`: è il formato da preferire. Quelle orizzontali che il locale ha già si portano in verticale prima di caricarle:

- **Scattate dall'alto** (pizze, taglieri, piatti tondi): girale di 90°, tenendo in basso il lato con più tavolo libero.
- **Con scritte o loghi leggibili:** non girarle, ritaglia in verticale attorno al piatto.
- **Scattate di lato** (hamburger, bicchieri, torte): lasciale orizzontali, girate sembrerebbero cadere.

Ritaglia ogni foto con il piatto al centro e largo circa il 90% dell'immagine: scorrendo, i piatti restano fermi e della stessa grandezza. Prima di metterle nella repo riducile a 1080 px di larghezza, in WebP. Non si aggiungono parti inventate: chi legge deve vedere il piatto vero.

**Foto senza sfondo, per i template `tinte` e `giostra`.** `python scripts/ritaglia.py clienti/<nome>/foto/*.jpg` toglie lo sfondo e scrive accanto `<nome>-ritaglio.webp` (serve Python; come installarlo è scritto nel file). Guarda ogni risultato: se il bordo è sbagliato, nella scheda metti la foto normale ritagliata quadrata attorno al piatto, e il template la mostra in un cerchio (`tinte`) o in una cornice (`giostra`). Nelle prove 13 foto su 19 sono venute bene al primo colpo: hamburger, pizze intere e bicchieri quasi sempre, i piatti tagliati dal bordo della foto quasi mai. Dall'admin il ristoratore può caricare foto normali o PNG già senza sfondo.

## 3. Prova sul computer

```sh
npm run cliente -- controlla <nome>
npm run dev                               # resta aperto; i comandi dopo in un altro terminale
npm run cliente -- crea <nome>
```

Apri `http://<nome>.localhost:3000` e guardalo a 320, 390 e 1440 px.

## 4. Metti online

La prima volta crea il tuo accesso, valido nell'admin di tutti i clienti: `docker compose exec app cliente operatore <la tua email>`.

Unisci la cartella in `main`, aspetta che GitHub abbia costruito l'immagine, poi sulla VPS:

```sh
cd ~/chemangiamo && ./aggiorna.sh
docker compose exec app cliente crea <nome>
docker compose exec app cliente accesso <nome> <email del ristoratore> --scegli
docker compose exec app cliente pubblica <nome>
```

Con `--scegli` il comando chiede la password decisa con il proprietario, almeno 10 caratteri. Senza, ne crea una e la mostra una volta sola. Lo stesso comando la cambia se il cliente la perde. Poi il proprietario cambia da solo email e password in **Account**.

Finché il menu non è pubblicato si apre con il suo indirizzo, ma Google non lo mostra.

## 5. Installa l'admin sul telefono del proprietario

Facoltativo: `<nome>.chemangiamo.menu/admin` funziona per intero anche dal browser, su telefono e computer. Installato, si apre dalla schermata Home con nome e icona del locale. L'icona nasce dal logo; se manca, dall'iniziale sui colori del cliente. Quindi carica il logo prima di installare.

Dal telefono del proprietario apri `<nome>.chemangiamo.menu/admin/app`: mostra i passi giusti per quel telefono.

- **iPhone:** in Safari, Condividi, poi Aggiungi alla schermata Home. Accedi dopo, dentro l'app: non eredita l'accesso fatto in Safari.
- **Android:** in Chrome, tasto Installa.

Prima di salutare, prova insieme a lui: cambia un prezzo e guardalo dal QR code. L'accesso resta attivo finché l'admin si usa almeno una volta ogni 30 giorni.

### Controlla il link condiviso

L'anteprima si crea da sola: foto di copertina e cartello con il logo. Senza logo c'è il nome nel font dei titoli, senza foto il colore del locale. Si aggiorna quando il ristoratore cambia logo, copertina o nome.

1. Prima di mettere online guarda `http://<nome>.localhost:3000/anteprima.jpg`: il logo si legge e la foto si riconosce.
2. Quando il menu è online, manda il link a te stesso su WhatsApp, da iPhone e da Android, sia della copertina sia di `/menu`. Devono comparire immagine, nome e frase del locale.
3. Se il locale lo mette su Instagram o Facebook, provalo anche lì. Facebook tiene in memoria la versione vecchia: si aggiorna con il suo [Debugger di condivisione](https://developers.facebook.com/tools/debug/).

I messaggi già inviati tengono l'immagine che avevano.

## Demo per una visita a freddo

Prepariamo il menu vero di un locale che non è ancora cliente, per mostrarglielo già pronto.

1. **Fonte.** Parti dalla pagina pubblica del suo menu attuale. Apri tutte le categorie e conta i piatti: devono tornare nella scheda.
2. **Cartella.** `clienti/demo-<nome>/`. Con il prefisso `demo-` il cliente si crea da solo con `npm run dev`; per aggiornare una demo già creata, cancella `.dati` e riavvia.
3. **Dati.** Nomi, ingredienti e prezzi come nella fonte, correggendo solo i refusi. I formati dello stesso prodotto diventano un piatto con più `prices`. Un dato mancante o dubbio si lascia fuori e si segnala.
4. **Allergeni.** Copia solo quelli scritti nella fonte. Se mancano, o contraddicono gli ingredienti, ometti il campo: il menu dirà "non ancora indicati".
5. **Aspetto.** Colori dal logo. Font del template: si cambiano solo se lo chiede Matteo.
6. **Foto.** Quelle del locale, se Matteo lo chiede, ridotte a 1080 px in WebP. In una categoria mettile a quasi tutti i piatti o a nessuno: con una sola foto gli altri restano riquadri vuoti. Annota la provenienza in `foto/CREDITI.md`.
7. **Bozza riconoscibile.** Scrivi "Bozza dimostrativa" in `tagline` e in `note`. Non lanciare `pubblica`: la bozza ha già `noindex`.

**Non va sulla VPS** finché il locale non dà l'ok, anche per foto e logo. Dopo il sì: togli il prefisso `demo-` e le scritte di bozza, fai confermare prezzi e allergeni, poi riprendi dal punto 3.

## Dopo la consegna

Il menu è del ristoratore: la scheda non lo sovrascrive più. Per cambiare solo template, colori o font: modifica la scheda, aggiorna la VPS e lancia `cliente aspetto <nome>`. Se cambia pacchetto: `cliente pacchetto <nome> degustazione`, e la firma si aggiorna subito. Per spegnere un cliente senza cancellare nulla: `cliente sospendi <nome>`.
