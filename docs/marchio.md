# Marchio Che Mangiamo

Lettere a blocchi, nere su giallo, come un cartello. Vale per landing, admin, social e stampa. I menu dei clienti usano i loro colori e font, non questi. Per costruire le pagine c'è il [design system](design-system.md).

**L'idea:** «Che mangiamo?» è la domanda che si fa a ogni tavolo. Il logo la scrive grande, come un'insegna, e le lettere si allargano finché ogni riga è piena.

| | |
| --- | --- |
| Giallo | `#FFCD12`, RGB 255 205 18 |
| Nero | `#15120E`, RGB 21 18 14 |
| Bianco | `#FFFFFF`, per gli sfondi di lettura |
| Titoli | Che Mangiamo, `public/fonts/che-mangiamo.woff2`, disegnato per noi |
| Testi | Hanken Grotesk, `public/fonts/hanken-grotesk.woff2` |

## Quale file usare

Sono in `public/marchio`. Scritta, blocco e C esistono in nero, `-giallo` e `-bianco`.

| File | Dove |
| --- | --- |
| `scritta.svg` | Intestazione del sito, firma, tutto ciò che è largo e basso |
| `blocco.svg` | Logo principale: post, stampe, spazi quadrati. Da 48 px in su |
| `c.svg` | Solo sotto i 48 px |
| `icona-browser.svg` | Scheda del browser. La mette `useBrandHead()` |
| `icona-app.svg` | Icona sul telefono |
| `profilo-social.png` | Foto profilo, già centrata per il ritaglio tondo |
| `anteprima.png` | Immagine dei link condivisi, 1200 × 630. Il blocco sta al centro, così resta intero anche nel riquadro piccolo di WhatsApp. Per i menu dei clienti la compone `server/services/preview.ts`, con il loro logo |

## Regole del logo

- Nero su giallo, giallo su nero, nero su bianco. Mai giallo su bianco: non si legge.
- Attorno al logo resta libero almeno lo spazio di mezza lettera.
- Il logo non si inclina, non si stira e non prende ombre o contorni, tranne negli adesivi. La scritta non scende sotto i 100 px di larghezza.
- «Che Mangiamo» nei testi, `chemangiamo.menu` per l'indirizzo, la scritta attaccata solo nel logo.
- Su una foto il logo sta dentro un rettangolo giallo o nero, mai direttamente sopra.
- Accanto al logo di un locale c'è solo la scritta, più piccola: il protagonista è il locale.

## Come parla

Come un cameriere bravo: diretto, gentile, veloce. Dà del tu al ristoratore.

| Sì | No |
| --- | --- |
| «Se cambi un prezzo, il QR code resta quello.» | «Una soluzione innovativa per digitalizzare la tua attività» |
| «I piatti li carichiamo noi.» | «Il nostro team ti supporterà nell'onboarding» |
| «Scrivi il nome del locale.» | «Campo obbligatorio» |

- Frasi corte, una cosa per frase. Parole della sala: tavolo, piatto, servizio, esaurito. Niente «soluzione», «esperienza», «rivoluziona», «a 360 gradi».
- Un titolo è una domanda, un fatto o un ordine breve: «Stasera che mangiamo?», «Si parte così», «Manchi tu».
- Niente emoji, niente punti esclamativi, niente trattini lunghi. Le virgolette sono « ».
- Solo cose vere. Clienti, numeri e recensioni inventati non si pubblicano. I prezzi stanno in `app/landing/content.ts`.
- Un errore dice cosa è successo e cosa fare: «La rete non ha risposto. Riprova.»

Frasi pronte:

- Apertura: «Stasera che mangiamo?»
- Firma: «Che mangiamo? È scritto qui.»
- In una riga: «Menu digitali per ristoranti, pizzerie e bar, con i colori del locale. Si aprono dal QR code e i prezzi li cambi tu.»
- Invito: «Consulenza gratuita», «Guarda i menu», «Fatti ricontattare».

## Immagini per i social

`marchio/post.py` compone un'immagine già in regola: titolo a righe piene, una frase, la firma. Crea SVG e PNG.

```sh
pip install fonttools==4.69.1 brotli uharfbuzz==0.57.0
python marchio/post.py storia giallo "STASERA/CHE/MANGIAMO?" "La risposta è già sul telefono." -o storia.svg
```

| Formato | Misura | Dove |
| --- | --- | --- |
| `post` | 1080 × 1350 | Instagram e Facebook. Il testo resta lontano dai lati, che la griglia del profilo può tagliare |
| `quadrato` | 1080 × 1080 | Google, LinkedIn, dove serve quadrato |
| `storia` | 1080 × 1920 | Storie e copertine dei reel. Sopra e sotto restano liberi per i comandi dell'app |
| `link` | 1200 × 630 | Anteprima di un link |

- Colori: `giallo`, `nero` o `bianco`. In una griglia comanda il giallo, circa due post su tre.
- Titolo da due a quattro righe, una frase sola sotto. Il resto va nel testo del post.
- Con la foto di un piatto: foto a tutto campo e una fascia gialla o nera con le parole, mai scritte sopra il cibo.
- Le misure delle app cambiano: controllale prima di una campagna.

## Varianti, poster e adesivi già pronti

Approvati da Matteo il 30 dicembre 2026. Prima di disegnare qualcosa di nuovo per social, stampe o gadget si parte da qui. Il logo ufficiale resta quello giallo e nero.

| `marchio/varianti/` | Cosa c'è |
| --- | --- |
| `scritta/`, `blocco/` | I loghi in otto colori, SVG senza sfondo. Il nome dice il colore o il fondo su cui vanno |
| `poster/` | Tavole 1080 × 1350: colori, composizioni, logo con gli occhi di Mo, due motivi da sfondo, adesivi, Mo e Pidieffe |
| `adesivi/` | Ogni adesivo con il suo bordo, su fondo trasparente, 1080 px |
| `mo-nero/`, `mo-giallo/` | Otto pose di Mo in SVG |

`node social/crea.mjs varianti` e poi `node social/pacchetto.mjs` li rifanno in alta risoluzione, PNG compresi. Le coppie di colori stanno in `social/varianti.ts`.

## Stampa

- Si consegnano gli SVG di `public/marchio`: sono vettoriali e vanno bene a ogni misura. Larghezza minima 25 mm per la scritta, 12 mm per il blocco.
- Punto di partenza per la tipografia: giallo C0 M18 Y95 K0, vicino al Pantone 116 C; nero K100 sui testi. Sono conversioni a calcolo: prima di stampare serve una prova colore.
- Un QR code è nero su bianco o su giallo, con il margine libero attorno. Mai giallo su nero, mai con il logo sopra.
- Prima di stampare in quantità o registrare il marchio va fatta una ricerca sui marchi già registrati. Non è ancora stata fatta.

## Scrivere altre parole con le lettere del logo

Il font ha solo maiuscole (le minuscole diventano maiuscole), numeri, `À È É Ì Ò Ù` e `. , : ; ! ? ’ · - – + / € « »`. Il resto, come `%` e `&`, passa al font successivo. Va bene per titoli brevi, non per i testi.

```css
@font-face {
  font-family: "Che Mangiamo";
  src: url("/fonts/che-mangiamo.woff2") format("woff2");
  font-stretch: 100% 300%;
  font-display: swap;
}
```

`font-stretch` allarga le lettere da 100% a 300% senza deformare i tagli, e si può animare. Per un blocco come il logo, ogni riga sta su un elemento a parte con `line-height: .749` e una larghezza diversa, scelta perché le righe finiscano insieme: nel logo CHE 205.5%, MAN 177%, GIA 230.3%, MO 259.4%. Con `line-height: .749` gli accenti toccano la riga sopra: in quel caso serve almeno `.95`.

Per cambiare il disegno si modifica `marchio/font.py`, poi `node marchio/immagini.mjs` rifà i PNG.
