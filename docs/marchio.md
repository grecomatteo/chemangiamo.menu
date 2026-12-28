# Marchio Che Mangiamo

Lettere a blocchi, nere su giallo, come un cartello. Vale per landing, admin e social. I menu dei clienti usano i loro colori e font, non questi.

| | |
| --- | --- |
| Giallo | `#FFCD12`, RGB 255 205 18 |
| Nero | `#15120E`, RGB 21 18 14 |
| Bianco | `#FFFFFF`, per gli sfondi di lettura |
| Titoli | Che Mangiamo, `public/fonts/che-mangiamo.woff2`, disegnato per noi |
| Testi | Hanken Grotesk, `public/fonts/hanken-grotesk.woff2` |
| Tono | Diretto e breve, da cartello: «Che mangiamo? È scritto qui.» |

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
| `anteprima.png` | Immagine dei link condivisi, 1200 × 630. Per i menu dei clienti la crea `/anteprima.jpg`, dalla loro copertina |

## Regole

- Nero su giallo, giallo su nero, nero su bianco. Mai giallo su bianco: non si legge.
- Attorno al logo resta libero almeno lo spazio di mezza lettera.
- Il logo non si inclina, non si stira e non prende ombre o contorni. La scritta non scende sotto i 100 px di larghezza.
- «Che Mangiamo» nei testi, `chemangiamo.menu` per l'indirizzo, la scritta attaccata solo nel logo.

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

`font-stretch` allarga le lettere da 100% a 300% senza deformare i tagli, e si può animare. Per un blocco come il logo, ogni riga sta su un elemento a parte con `line-height: .749` e una larghezza diversa, scelta perché le righe finiscano insieme: nel logo CHE 205.5%, MAN 177%, GIA 221.6%, MO 259.4%. Con `line-height: .749` gli accenti toccano la riga sopra: in quel caso serve almeno `.95`.

Per cambiare il disegno si modifica `marchio/font.py`, poi `node marchio/immagini.mjs` rifà i PNG.
