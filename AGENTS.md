# Istruzioni per chi lavora sul codice

Parti dal README. Per un nuovo cliente segui `docs/nuovo-cliente.md`, per un template `docs/nuovo-template.md`. Prima di toccare l'aspetto o i testi di landing e admin leggi `docs/design-system.md` e `docs/marchio.md`. Per post, copioni e video dei social leggi `docs/social.md`.

- Testi dell'interfaccia, documenti e commenti in italiano semplice. Nomi nel codice in inglese.
- Un nuovo cliente non richiede codice: solo la cartella `clienti/<nome>`. Se serve codice, manca una funzione alla piattaforma.
- Una modifica a un template arriva a tutti i clienti che lo usano. Se può valere per un cliente solo, chiedi a Matteo: tutti, o copia dedicata? Regola in `docs/nuovo-template.md`.
- Ogni API dell'admin usa `defineAdminHandler`; ogni query sui dati di un ristorante filtra per `restaurantId`.
- `allergens: null` vuol dire "non indicati", `[]` vuol dire "nessuno". Non confonderli e non inventare allergeni.
- Niente password, email di clienti o altri segreti nella repo.
- Icone solo da `@phosphor-icons/vue`. Font solo con licenza per il web, serviti da noi.
- Prova le modifiche visibili a 320, 390 e 1440 px.
- `npm run verify` verde prima di ogni push. Commit e PR senza firme di strumenti AI.
- Se cambi qualcosa descritto nei documenti, aggiornali nella stessa PR.
