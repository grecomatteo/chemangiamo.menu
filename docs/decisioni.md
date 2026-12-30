# Decisioni

| Scelta | Perché |
| --- | --- |
| Una sola app per tutti i clienti | Una correzione vale per tutti; un cliente nuovo è una scheda, non un sito |
| Nuxt con il backend nello stesso progetto | Un solo linguaggio e una sola cosa da pubblicare |
| CSS semplice, senza Tailwind | Ogni template ha un carattere suo; colori e font del cliente sono variabili CSS |
| PostgreSQL e foto sulla VPS | Nessun servizio esterno da pagare; copie semplici |
| La scheda in `clienti/` serve solo alla creazione | Poi il menu è del ristoratore: un aggiornamento non può sovrascriverlo |
| La firma in fondo al menu dipende dal pacchetto | Fascia gialla con Assaggio, firma discreta con gli altri. Un solo componente, `MenuSignature.vue`, per tutti i template |
| Allergeni "non indicati" diversi da "nessuno" | Non dichiariamo sicuro un piatto che nessuno ha controllato |
| Sessioni nel database, un cookie per sottodominio | Si possono chiudere subito, e l'accesso di un locale non vale per un altro |
| Accesso operatore unico, creato solo da riga di comando | Prepariamo noi il primo menu di ogni cliente; dal sito nessuno può diventare operatore |
| Limite ai tentativi di accesso in memoria | Conta per connessione e per email, e verifica poche password insieme. L'app gira in un solo processo. Con più processi va spostato nel database |
| Admin installabile (PWA) senza alcuna copia dei dati | Prezzi sempre dal server. `admin-sw.js` mostra solo l'avviso "senza rete"; il menu pubblico non si installa |
| Senza rete non si salva e non si mette in coda | Una modifica sembra fatta solo quando il server l'ha confermata |
| Foto in WebP a 480, 960 e 1600 px | Leggere su telefoni economici; la ricodifica toglie la posizione GPS |
| Anteprima dei link composta dal server (`preview.ts`) | Il logo si vede sempre e segue le modifiche del ristoratore. `fontkit` trasforma il nome in un disegno con il font del locale: nel server non ci sono font installati |
| Font serviti da noi | Più veloci, e nessun dato dei visitatori va a Google |
| Immagine Docker costruita da GitHub | La VPS la scarica soltanto: non usa le sue risorse per costruirla |
| Un indirizzo jolly nel tunnel | Un cliente nuovo è online senza toccare Cloudflare |
| Logo a blocchi giallo e nero, con un font nostro | Le lettere sono disegnate da zero: nessuna licenza, 3 KB, e ogni titolo parla come il logo |
| Titoli della landing composti lettera per lettera (`BlockText.vue`) | Ogni riga riempie la larghezza come nel logo, già dal server e senza salti |
| GSAP solo nella landing, scaricato dopo la pagina | Serve per le animazioni legate allo scorrimento, anche su Safari e Firefox meno recenti; i menu restano leggeri |
| Bozze e demo nascoste con `noindex`, non con `robots.txt` | Se un motore non può leggere la pagina, non legge nemmeno il divieto |
| Niente `llms.txt` e niente dati strutturati per le domande frequenti | Google dichiara di non usarli. Le risposte sono già scritte nella pagina |
| Un solo file di variabili, `tokens.css`, per landing e admin | Un colore si cambia in un posto. I menu dei clienti restano fuori: il loro aspetto è del locale |
| Nel template `storie` la foto si muove solo all'arrivo | Un movimento continuo stanca e consuma batteria; 1,6 secondi bastano a farlo notare a fine scorrimento |
| `rifai` solo per le demo | Una demo si corregge dalla scheda; il menu di un cliente vero è del ristoratore e non si può ricreare per sbaglio |
