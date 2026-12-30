# Aggiungere un cliente

Non serve scrivere codice. Il nome della cartella diventa il sottodominio: minuscole, numeri e trattini, per esempio `da-gino`.

**Da dove si parte**

| Situazione | Cosa seguire |
| --- | --- |
| Il locale non sa ancora nulla, vogliamo mostrargli il suo menu già pronto | [Demo per una visita a freddo](#demo-per-una-visita-a-freddo) |
| La demo è piaciuta | [Quando il locale dice sì](#quando-il-locale-dice-sì) |
| Il locale ha già comprato | I passi da 1 a 5 |

**Cosa si chiede a Matteo, tutto in una volta:** template, se non l'ha detto; pacchetto, se il locale ha comprato; l'uso delle foto del locale. Il resto si decide seguendo questa guida.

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

Crea `clienti/<nome>/cliente.json`. Un esempio completo, con logo, foto e un locale vero, è `clienti/demo-ciro-panini-show`.

```json
{
  "name": "Da Gino",
  "tagline": "Pesce fresco dal 1982.",
  "address": "Via Roma 1, Bari",
  "phone": "+39 080 000 0000",
  "hours": "Tutti i giorni 19:00 – 23:00",
  "instagram": "dagino",
  "coverCharge": "2,00",
  "logo": "foto/logo.webp",
  "cover": "foto/sala.webp",
  "plan": "assaggio",
  "template": "vetrina",
  "theme": {
    "colors": { "background": "#ffffff", "text": "#1c1a19", "accent": "#c4281c" },
    "fonts": { "heading": "poppins", "body": "poppins" }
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
- **Template:** si parte da `venues` in `app/landing/content.ts`, che per ogni tipo di locale dice lo stile consigliato e l'alternativa, poi si guarda nella tabella dei [template pronti](nuovo-template.md#i-template-pronti) se le foto e la lunghezza del menu vanno bene.
- **Solo suoi:** colori, font, logo e foto valgono per questo cliente e non toccano gli altri. Se gli serve una struttura diversa, non si modifica il template: si fa una copia dedicata. Regola completa in [nuovo-template.md](nuovo-template.md#solo-un-cliente-o-tutti).
- **Colori:** testo e sfondo devono avere contrasto almeno 7:1. L'accento può essere qualsiasi colore del marchio.
- **Font:** si parte da quelli del template (guarda la sua demo) e si cambiano solo quando lo dice Matteo. Un nome da `shared/fonts.ts`, oppure il font del cliente: metti il `.woff2` in `clienti/<nome>/font/` e scrivi `{ "name": "Nome Font", "file": "font/nome.woff2" }`. Solo con licenza web; se manca, scegli il più simile in elenco.
- **Piatto:** `name`, e se servono `description`, `price` oppure `prices`, `allergens`, `tags`, `photo`. I valori ammessi sono in `shared/allergens.ts`. `[]` significa "nessun allergene", il campo assente "non indicati". Un piatto senza prezzo si può pubblicare: basta omettere `price`.
- **Foto:** metti gli originali in una cartella fuori dalla repo, con il nome del piatto, e lancia `npm run cliente -- foto <nome> <cartella>`: le raddrizza, le riduce e le copia in `clienti/<nome>/foto`. In `vetrina`, in una categoria mettile a quasi tutti i piatti o a nessuno: con una sola foto gli altri restano riquadri vuoti. Formato ideale: [foto da chiedere o da scattare](#foto-da-chiedere-o-da-scattare).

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

Ritaglia ogni foto con il piatto al centro e largo circa il 90% dell'immagine: scorrendo, i piatti restano fermi e della stessa grandezza. Poi passale con il comando `foto`, come sopra. Non si aggiungono parti inventate: chi legge deve vedere il piatto vero.

**Foto senza sfondo, per i template `tinte` e `giostra`.** `python scripts/ritaglia.py clienti/<nome>/foto/*.jpg` toglie lo sfondo e scrive accanto `<nome>-ritaglio.webp` (serve Python; come installarlo è scritto nel file). Guarda ogni risultato: se il bordo è sbagliato, nella scheda metti la foto normale ritagliata quadrata attorno al piatto, e il template la mostra in un cerchio (`tinte`) o in una cornice (`giostra`). Nelle prove 13 foto su 19 sono venute bene al primo colpo: hamburger, pizze intere e bicchieri quasi sempre, i piatti tagliati dal bordo della foto quasi mai. Dall'admin il ristoratore può caricare foto normali o PNG già senza sfondo.

## 3. Prova sul computer

```sh
npm run cliente -- controlla <nome>
npm run dev                               # resta aperto; i comandi dopo in un altro terminale
npm run cliente -- crea <nome>
```

Apri `http://<nome>.localhost:3000` e guardalo a 320, 390 e 1440 px. Controlla:

- copertina: il logo si legge, la foto non taglia il piatto, l'indirizzo apre la mappa giusta;
- menu: il numero di piatti torna con la fonte, ogni foto è sul piatto giusto, nessun riquadro vuoto;
- scheda di un piatto con più prezzi, di uno senza allergeni e di uno con il nome lungo;
- ricerca, e la firma giusta in fondo;
- `http://<nome>.localhost:3000/anteprima.jpg`: il logo si legge e la foto si riconosce.

`crea` funziona una volta sola. Se poi cambi la scheda, in locale: `aspetto` per template, colori e font; per tutto il resto l'admin, oppure cancella `.dati` e riparti. Le demo si rifanno con `rifai`.

Alla fine `npm run verify`, PR e unione in `main`.

## 4. Metti online

Prima del primo cliente vero vanno chiusi i punti elencati nel [piano](piano.md): dominio, privacy e contratto, copie di sicurezza. La VPS si prepara con [vps.md](vps.md).

La prima volta crea il tuo accesso, valido nell'admin di tutti i clienti: `docker compose exec app cliente operatore <la tua email>`.

Con la cartella in `main`, aspetta che GitHub abbia costruito l'immagine, poi sulla VPS:

```sh
cd ~/chemangiamo && ./aggiorna.sh
docker compose exec app cliente crea <nome>
```

Il menu ora si apre con il suo indirizzo, ma Google non lo mostra. Manda il link al ristoratore: deve confermare **prezzi, allergeni, orari e foto**. Solo dopo il suo ok:

```sh
docker compose exec app cliente accesso <nome> <email del ristoratore> --scegli
docker compose exec app cliente pubblica <nome>
```

Con `--scegli` il comando chiede la password decisa con il proprietario, almeno 10 caratteri. Senza, ne crea una e la mostra una volta sola. Lo stesso comando la cambia se il cliente la perde. Poi il proprietario cambia da solo email e password in **Account**.

## 5. Consegna

1. **Admin sul telefono**, come qui sotto.
2. **QR code:** in `/admin/qr` si stampa o si scarica per il tipografo. Prima di stamparne tanti, provane uno con due telefoni.
3. **Link condiviso**, come [qui sotto](#controlla-il-link-condiviso).
4. **Google e Instagram:** il ristoratore mette l'indirizzo del menu nel suo Profilo dell'attività e nella bio. Noi aggiungiamo la sua `sitemap.xml` in Search Console.

### Installa l'admin sul telefono del proprietario

Facoltativo: `<nome>.chemangiamo.menu/admin` funziona per intero anche dal browser, su telefono e computer. Installato, si apre dalla schermata Home con nome e icona del locale. L'icona nasce dal logo; se manca, dall'iniziale sui colori del cliente. Quindi carica il logo prima di installare.

Dal telefono del proprietario apri `<nome>.chemangiamo.menu/admin/app`: mostra i passi giusti per quel telefono.

- **iPhone:** in Safari, Condividi, poi Aggiungi alla schermata Home. Accedi dopo, dentro l'app: non eredita l'accesso fatto in Safari.
- **Android:** in Chrome, tasto Installa.

Prima di salutare, prova insieme a lui: cambia un prezzo e guardalo dal QR code. L'accesso resta attivo finché l'admin si usa almeno una volta ogni 30 giorni.

### Controlla il link condiviso

L'anteprima si crea da sola: foto di copertina e cartello con il logo. Senza logo c'è il nome nel font dei titoli, senza foto il colore del locale. Si aggiorna quando il ristoratore cambia logo, copertina o nome.

1. Quando il menu è online, manda il link a te stesso su WhatsApp, da iPhone e da Android, sia della copertina sia di `/menu`. Devono comparire immagine, nome e frase del locale.
2. Se il locale lo mette su Instagram o Facebook, provalo anche lì. Facebook tiene in memoria la versione vecchia: si aggiorna con il suo [Debugger di condivisione](https://developers.facebook.com/tools/debug/).

I messaggi già inviati tengono l'immagine che avevano.

## Demo per una visita a freddo

Prepariamo il menu vero di un locale che non è ancora cliente, per mostrarglielo già pronto. Esempi fatti: `demo-ciro-panini-show` e `demo-due-fratelli`, ognuno con il suo `LEGGIMI.md`.

1. **Fonte.** Parti dalla pagina pubblica del suo menu attuale. Se l'ambiente di lavoro blocca il sito, chiedi a Matteo di consentirlo: serve anche per le foto.
2. **Leggi tutto.** Apri ogni categoria e conta i piatti. Allergeni, ingredienti e formati spesso sono dietro un pulsante o già nel codice della pagina, nascosti: il testo a vista non basta. Leggi anche avvisi, orari e consegna.
3. **Cartella.** `clienti/demo-<nome>/`. Con il prefisso `demo-` il cliente si crea da solo con `npm run dev` e resta nascosto a Google anche se qualcuno lo pubblica per sbaglio. Il pacchetto è `degustazione`, se Matteo non dice altro.
4. **Dati.** Nomi, ingredienti, prezzi e ordine delle categorie come nella fonte, correggendo solo i refusi. I formati dello stesso prodotto diventano un piatto con più `prices`, i doppioni si tolgono. Il totale deve tornare: piatti della fonte, meno doppioni e formati uniti. Un dato mancante o dubbio si lascia fuori e si segnala.
5. **Allergeni.** Copia solo quelli scritti nella fonte. Se mancano, o contraddicono gli ingredienti, ometti il campo: il menu dirà "non ancora indicati".
6. **Aspetto.** Colori dal logo. Se il colore del logo è troppo chiaro per scriverci va bene come accento: il template usa da solo il testo scuro. Font del template: si cambiano solo se lo chiede Matteo.
7. **Logo e foto.** Quelli del locale, se Matteo lo chiede; altrimenti immagini libere. Il logo va in PNG senza sfondo, in copertina la foto migliore. Annota la provenienza in `foto/CREDITI.md` e tieni gli originali fuori dalla repo, nei file del progetto.
8. **Bozza riconoscibile.** Scrivi "Bozza dimostrativa" in `tagline` e in `note`. Non lanciare `pubblica`.
9. **Prova** con i controlli del [passo 3](#3-prova-sul-computer). Dopo una correzione alla scheda: `npm run cliente -- rifai demo-<nome>`, che cancella anche le modifiche fatte a mano nell'admin di quella demo.
10. **Conserva.** Scrivi `clienti/demo-<nome>/LEGGIMI.md`: fonte e data, scelte fatte, cosa chiedere al locale. Copia la forma da quello di Ciro.
11. **Consegna a Matteo:** il link, le schermate del telefono e l'elenco delle cose da chiedere durante la visita.

**Non va sulla VPS** finché il locale non dà l'ok, anche per foto e logo. Durante la visita si apre dal computer di Matteo, che deve restare acceso con il sito avviato: prova il link dal telefono prima di uscire e porta le schermate come riserva.

### Quando il locale dice sì

1. Chiedi a Matteo quale pacchetto ha comprato e scrivilo in `plan`. Se è Assaggio, i piatti li carica il ristoratore e il template è `vetrina`: vedi [i tre pacchetti](#i-tre-pacchetti).
2. Fatti dire quello che manca, dal `LEGGIMI.md`, e fatti confermare prezzi, allergeni e uso di foto e logo. Aggiorna la scheda.
3. Rinomina la cartella senza `demo-` e togli "Bozza dimostrativa" da `tagline` e `note`. Aggiorna `CREDITI.md` e `LEGGIMI.md` con il consenso e la data.
4. Se il menu della fonte è cambiato dalla data scritta nel `LEGGIMI.md`, riallinealo.
5. Riprendi dal [passo 3](#3-prova-sul-computer).

## Dopo la consegna

Il menu è del ristoratore: la scheda non lo sovrascrive più. Per cambiare solo template, colori o font: modifica la scheda, aggiorna la VPS e lancia `cliente aspetto <nome>`. Se cambia pacchetto: `cliente pacchetto <nome> degustazione`, e la firma si aggiorna subito. Per spegnere un cliente senza cancellare nulla: `cliente sospendi <nome>`.
