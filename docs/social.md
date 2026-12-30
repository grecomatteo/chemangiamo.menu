# Social

Le scelte confermate da Matteo per Instagram e TikTok, in un posto solo. Chi scrive un post, un copione o un video legge prima questa pagina, poi [marchio](marchio.md) per logo, tono e formati. In fondo ci sono anche le scelte [provvisorie](#provvisorio) e quelle [scartate](#scartato), segnate come tali.

## Pubblico

- Parliamo al ristoratore: ristoranti, pizzerie, pub, bar e locali. Non a chi va a mangiare.
- Si gira su Instagram e TikTok.

## Tono

- Quello di [marchio](marchio.md#come-parla): un cameriere bravo, diretto e gentile. Testi da copywriter, niente frasi da AI.

## Strategia

- Un mix di tre strade, provate alla pari per capire quale rende di più: scenette animate, menu rifatti, QR e PDF scomodi.
- Il filo conduttore è sempre Che Mangiamo. In ogni post l'invito è: «Scrivici MENU e ti mostriamo i tuoi primi piatti già pronti.» Nei video lo accompagnano la nostra grafica e la voce.
- La cosa più importante di un video è che la gente resti a guardarlo. I sottotitoli ci sono sempre, con un carattere curato e credibile.
- I primi contenuti devono essere i più forti e i più divertenti: sono quelli che la gente vede per primi. Prima si crea attesa, con un'immagine di presentazione.
- Di ogni video si deve capire lo scopo: chi non ci conosce lo guarda una volta e sa dire che cosa facciamo e per chi.

## Come lavoriamo

- Prima di mostrare una proposta a Matteo si fa una revisione critica, con pro e contro di ogni alternativa.
- Ogni video ha una conversazione tutta sua e parte solo quando Matteo ha approvato i personaggi e il copione. Strategia, calendario e copioni si decidono in una, personaggi, mondo, voci e grafica in un'altra.
- Grafiche, video e voce si fanno con l'AI, in alta qualità. La voce è in italiano, pronunciata bene.
- Nessuna spesa per strumenti e skill.
- Si parte tra qualche settimana.
- La pubblicità a pagamento si decide insieme, più avanti.

## Personaggi e grafica

- Più di un personaggio, non una mascotte sola.
- Si parte con due: **Mo**, il cliente affamato al tavolo che non vuole aspettare, e **Pidieffe**, il vecchio menu in PDF, testardo e affezionato al locale. Quadro, il codice QR, può entrare dopo il primo mese. Din resta solo come suono del campanello. Esclusi: Boh e Seggiola.
- **Il mondo è confermato:** personaggi in 3D in un mondo quasi vero, in piedi sul tavolo di una trattoria, con tovaglia a quadri, bottiglie dietro e luce calda.
- **Mo e Pidieffe sono confermati** il 30 dicembre. Mo è nero come il logo, con il tovagliolo giallo che porta scritto MO e la forchetta in mano. Pidieffe è un menu plastificato con la fascia rossa «PDF» in cima. Non si cambiano da un video all'altro.
- Sulle grafiche si usa lo stesso Mo senza sfondo, in `social/mondo/ritagli/`. Nella chiusura «Scrivici MENU» c'è già, con tre piatti di tre locali demo diversi (Cornicetto, Nonna Dritta e Panmatto): la didascalia deve dire che i locali sono inventati.
- I personaggi si devono riconoscere anche in mezzo schermo, circa 1080×900.
- Loghi colorati, poster e adesivi sono approvati e già pronti: [marchio](marchio.md#varianti-poster-e-adesivi-già-pronti).

## Voci

Fatte con ElevenLabs, piano gratis, modello `eleven_v4`. Sempre la stessa voce per lo stesso personaggio. Scelte da Matteo il 30 dicembre, dopo averle sentite insieme; le riserve restano pronte per un cambio. Le registrazioni di tutte e nove sono nella libreria del progetto, in `social/voci/elevenlabs/`.

| Ruolo | Voce | Riserve |
| --- | --- | --- |
| Marchio | Chris Basetta `t3hJ92dgZhDVtsff084B` | MarcoTrox `W71zT1VwIFFx3mMGH2uZ`, Lorenzo `DTGwzA4YLrWB1FAT6Uas` |
| Mo | Andrea Loco `paraDwhkbSkX4FhBkAzc` | Antonio `JfznbVXrGXYh0gZo9Lcp`, Davide `ImsA1Fn5TNc843fFdz99` |
| Pidieffe | Luca Brasi `UlwxMDtxqMDYmG6pk2q6` | Corrado Noventa `J098KweijcPPrlgo1irz`, Vito Pepe `TdZgLZ1h5vbFJrgh8QqK` |

- Ogni voce ha la sua fascia nei sottotitoli: marchio giallo su nero, Mo nero su giallo, Pidieffe nero su bianco.
- Nella repo stanno solo le registrazioni usate, in `social/voci/`, con i tempi delle parole in `battute.json`.
- Si usa il piano gratis: lo ha deciso Matteo il 30 dicembre, e non si richiede. Sa che per ElevenLabs quell'audio [non è per uso commerciale](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform). Per mettersi in regola basta un mese pagato, rifacendo le battute in quel mese.

## Come si gira un video in 3D

Serve Python 3.13 con `pip install bpy`, più playwright e ffmpeg. Per un episodio nuovo si copia `social/mondo/allarga.py`, che contiene solo la scaletta: chi c'è, che posa fa, da dove si guarda. Sala, luci e personaggi stanno in `social/mondo/trattoria.py`, in comune a tutti i video. In `social/mondo/telefono.py` c'è il telefono con un nostro menu vero sullo schermo, che scorre e apre la scheda di un piatto.

1. **Copione.** Si parte solo da un copione e da personaggi approvati.
2. **Voci.** Si registrano su ElevenLabs con le voci qui sopra, tutte le battute di un personaggio in un file solo, separate da pause. Il file va in `social/voci/` e le parole con i loro secondi in `battute.json`.
3. **Montaggio.** In `social/video.ts` si aggiunge il video, con battute, scene e suoni. `node social/crea.mjs 12 voci` scrive quando parla chi, così le bocche si muovono a tempo.
4. **Prova.** `python social/mondo/allarga.py prova` fa una foto piccola per inquadratura (`prova 0.9` quasi alla fine); `bozza` fa tutti i fotogrammi in piccolo, in circa sei minuti: qui si correggono ritmo e sottotitoli. `personaggi.py` fotografa solo i personaggi, e con `ritagli` rifà Mo senza sfondo.
5. **Fotogrammi.** `python social/mondo/allarga.py` impiega circa mezz'ora; con `finale` escono più nitidi, in circa un'ora, e servono quando si deve leggere uno schermo. Dopo una bozza si svuota prima `.uscita/mondo/allarga` (tranne `voci.json`). I fotogrammi già pronti si riusano, ma toccando `trattoria.py` o `telefono.py` si rifanno tutti.
6. **Video.** `node social/crea.mjs 12 prova` dà un foglio per controllare in fretta, `node social/crea.mjs 12` il video in `social/.uscita/`.

`.uscita` non sta nella repo: il video finito si copia nella libreria del progetto.

## Schede dei video

Battute, scene e secondi stanno in [social/copioni.md](../social/copioni.md); Trovata in [social/lancio.md](../social/lancio.md#trovata). Matteo ha scelto di provare in video le due versioni del primo; gli altri copioni non sono ancora approvati.

| | Scopo: chi lo guarda capisce che | Secondi | Finale | Stato |
| --- | --- | --- | --- | --- |
| Trovata | Mo siamo noi, e rifacciamo i menu | Da misurare | Lungo | Proposta |
| 1. Allarga, versione A | Il PDF fa faticare il cliente, il nostro menu no | 18 | Corto | Video di prova fatto, da confrontare con la B |
| 1. Due tavoli, versione B | Lo stesso, con i due menu a confronto | 18 | Corto | Da provare in video, scelta di Matteo |
| 2. Fermo al 2019 | Con noi il prezzo si cambia dal telefono | 16 | Corto | Proposta |
| 3. Ottima scelta | Con noi un piatto finito si toglie con un tocco | 16 | Corto | Proposta |
| 4. Trova il doppio cheddar | Nel nostro menu un piatto si trova subito | 17 | Lungo | Video di prova fatto |
| 5. Neanche un piatto | Rifacciamo il menu, i piatti restano i tuoi | 18 | Lungo | Proposta |
| 6. Lui non lo sa | Un ristoratore vero si è trovato il menu rifatto | 20 | Lungo | Manca il locale |
| 7. Nessuno odia il QR | Il problema è quello che il QR apre, e noi lo rifacciamo | 20 | Lungo | Proposta |
| 8. Il QR non ha colpe | Lo stesso, in un carosello da mandare a un collega | | | Carosello, manca l'ultima slide |
| 9. Non buttare la carta | Carta e QR stanno bene insieme | | | Carosello, da fare |

## Provvisorio

Si va avanti così, ma Matteo non ha ancora confermato.

- **Apertura:** due immagini di attesa, poi Trovata e la prima scenetta lo stesso giorno. Il 30 dicembre Matteo non sapeva ancora scegliere, e non è sicuro che «Allarga» vada bene per prima.
- **Primo video:** si decide guardando le versioni A e B. La proposta è «Due tavoli», perché si capisce dal primo secondo.
- **Data:** lunedì 1 febbraio 2027. Calendario, profili e risposte ai messaggi in [social/lancio.md](../social/lancio.md).
- **Finale corto per le scenette e lungo per gli altri**, per vedere quale porta più messaggi.
- **Nome dei profili:** `chemangiamo.menu`.

Mancano: i prezzi veri, chi risponde ai messaggi, un locale vero da filmare.

## Scartato

| Che cosa | Perché |
| --- | --- |
| Una strada principale, con le altre di contorno | Matteo vuole provarle tutte e confrontarle |
| «Il ristoratore che guarda», terza storia per il primo video | Matteo ha scelto le altre due |
| Prima storia di «Allarga», solo battute e invito | Non si capiva lo scopo del video |
| «Nessuno odia il QR» il primo giorno | Di QR e PDF parlano già tutti i concorrenti ([numeri](../social/copioni.md#con-chi-ci-confrontiamo)) |
| Competere sul prezzo | Leggimenu ha un piano gratis per sempre: noi puntiamo sul menu fatto da noi, e bello |
| Personaggi disegnati e piatti nei video | Matteo vuole scene quasi vere, più credibili. I disegni restano per logo, adesivi e immagini |
| Mo tutto nero, senza niente addosso | Poco riconoscibile |
| Mo giallo, e Mo come la O del logo in piedi | Matteo ha preferito quello col tovagliolo |
| Boh e Seggiola | Non piacciono a Matteo |
| Le cinque voci gratuite Supertonic | Scartate dopo l'ascolto, sostituite da ElevenLabs. `social/voce.py` serve solo ai vecchi video `mascotte` e `tiramisu`, finché non si rifanno |

Quando Matteo sceglie, la scelta entra qui nella stessa giornata.
