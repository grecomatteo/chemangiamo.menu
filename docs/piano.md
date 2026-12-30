# Piano

**Obiettivo.** Vendere ai ristoranti un menu digitale curato, con i loro colori e font, che poi aggiornano da soli.

**Prima versione**

- Indirizzo per cliente: `nome.chemangiamo.menu`, con copertina e menu a sezioni. Solo consultazione.
- Template scelti dalle ispirazioni di Matteo, adattati a ogni cliente con colori, font, logo e foto.
- Admin per ristorante: piatti, prezzi, foto, ordine, esaurito, allergeni, dati del locale, QR code.
- Prima installazione fatta da noi, anche senza foto, che si aggiungono dopo.
- Landing con prezzi, pagina dei clienti e richiesta di consulenza gratuita.
- Pubblicazione sulla VPS con Docker, tunnel Cloudflare e copie di sicurezza.

**Dopo.** Social, menu in più lingue, lettura automatica di un menu in PDF o foto, statistiche, dominio proprio del cliente, tante foto caricate insieme e abbinate ai piatti dal nome del file.

**Fuori per ora.** Ordini al tavolo, prenotazioni, pagamenti.

**Prima del primo cliente vero**

- Dominio comprato e collegato a Cloudflare.
- Informativa privacy e contratto con il ristoratore (trattiamo la sua email).
- Copie di sicurezza anche fuori dalla VPS.

**Prima di mettere online la landing**

- Prezzi veri in `app/landing/content.ts` (oggi sono inventati), poi `samplePrices` a `false`.
- Modulo di contatto collegato: oggi controlla i campi ma non spedisce nulla. Servono il recapito di chi riceve le richieste e l'informativa privacy.
- Dati legali in fondo alla pagina, poi `launched` a `true` in `app/landing/content.ts`: toglie `noindex` e accende la sitemap.
- Clienti veri, con il loro consenso, in `app/landing/content.ts` (oggi sono inventati), poi `sampleClients` a `false`. Compaiono nella fascia, negli esempi e in `/clienti`. Le schermate in `public/landing` sono fatte a 390 × 844 dai template veri; le foto vengono da Unsplash.

**Appena il sito è online, da provare su telefoni veri**

Nel browser del computer queste cose non si possono controllare: servono `https`, una fotocamera e una stampante.

1. **Installare l'admin** su un iPhone e su un Android, seguendo Account → Installa sul telefono. Si apre dall'icona del locale e l'accesso resta attivo.
2. **Scattare la foto di un piatto** dal menu dell'admin. Si salva dritta e si vede nel menu pubblico.
3. **Stampare il QR code** e inquadrarlo con i due telefoni. Apre il menu giusto.

**Il giorno del lancio, per farsi trovare**

La parte nelle pagine è pronta: titoli, descrizioni, indirizzo ufficiale, dati strutturati, `robots.txt`, `sitemap.xml`. Ogni menu pubblicato ha i suoi; bozze e `demo-*` restano nascosti.

1. **Google Search Console:** proprietà di tipo Dominio per `chemangiamo.menu`, verificata da Cloudflare. Copre anche tutti i menu. Poi si invia `https://chemangiamo.menu/sitemap.xml`, e quella di ogni nuovo cliente.
2. **Bing Webmaster Tools:** si importa da Search Console. Serve anche alle AI che cercano con Bing.
3. **Cloudflare, traffico delle AI:** la voce Search deve restare consentita, altrimenti ChatGPT e gli altri non leggono il sito.
4. **Nuovo cliente pubblicato:** il ristoratore mette l'indirizzo del menu nel suo Profilo dell'attività su Google e su Instagram. È il modo più rapido per farlo trovare.

Come cercano i ristoratori: "menu digitale ristorante", "menu QR code ristorante", "quanto costa un menu digitale", "come creare un menu digitale", allergeni, obbligo del menu di carta. Titolo, descrizione e domande frequenti partono da qui. I volumi di ricerca non sono stati misurati: si guardano in Search Console dopo il lancio.
