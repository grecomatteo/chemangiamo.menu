# Aggiungere un cliente

Non serve scrivere codice. Il nome della cartella diventa il sottodominio: minuscole, numeri e trattini, per esempio `da-gino`.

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

- **Obbligatori:** `name`, `template`, `theme`, `sections` (anche vuoto, `[]`).
- **Template:** i nomi in `TEMPLATE_KEYS`, in `shared/theme.ts`.
- **Colori:** testo e sfondo devono avere contrasto almeno 7:1. L'accento può essere qualsiasi colore del marchio.
- **Font:** un nome da `shared/fonts.ts`, oppure il font del cliente: metti il `.woff2` in `clienti/<nome>/font/` e scrivi `{ "name": "Nome Font", "file": "font/nome.woff2" }`. Solo con licenza web; se manca, scegli il più simile in elenco.
- **Piatto:** `name`, e se servono `description`, `price` oppure `prices`, `allergens`, `tags`, `photo`. I valori ammessi sono in `shared/allergens.ts`. `[]` significa "nessun allergene".
- **Foto:** JPG, PNG o WebP dentro la cartella del cliente, meglio sotto i 2000 px.

**Scorciatoia:** lascia `"sections": []`, crea il cliente ed entra in `/admin`. Con **Incolla un menu intero** si inseriscono categorie, piatti e prezzi copiandoli da un PDF o da Word. Le foto si aggiungono dopo, da noi o dal ristoratore.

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
docker compose exec app cliente accesso <nome> <email del ristoratore>
docker compose exec app cliente pubblica <nome>
```

`accesso` mostra la password una volta sola. Lo stesso comando ne crea una nuova se il cliente la perde. Finché il menu non è pubblicato si apre con il suo indirizzo, ma Google non lo mostra.

## Dopo la consegna

Il menu è del ristoratore: la scheda non lo sovrascrive più. Per cambiare solo template, colori o font: modifica la scheda, aggiorna la VPS e lancia `cliente aspetto <nome>`. Per spegnere un cliente senza cancellare nulla: `cliente sospendi <nome>`.
