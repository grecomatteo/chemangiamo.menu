# Piano

**Obiettivo.** Vendere ai ristoranti un menu digitale curato, con i loro colori e font, che poi aggiornano da soli.

**Prima versione**

- Indirizzo per cliente: `nome.chemangiamo.menu`, con copertina e menu a sezioni. Solo consultazione.
- Template scelti dalle ispirazioni di Matteo, adattati a ogni cliente con colori, font, logo e foto.
- Admin per ristorante: piatti, prezzi, foto, ordine, esaurito, allergeni, dati del locale, QR code.
- Prima installazione fatta da noi, anche senza foto, che si aggiungono dopo.
- Landing con prezzi, pagina dei clienti e richiesta di consulenza gratuita.
- Pubblicazione sulla VPS con Docker, tunnel Cloudflare e copie di sicurezza.

**Dopo.** Social, menu in più lingue, lettura automatica di un menu in PDF o foto, statistiche, dominio proprio del cliente.

**Fuori per ora.** Ordini al tavolo, prenotazioni, pagamenti.

**Prima del primo cliente vero**

- Dominio comprato e collegato a Cloudflare.
- Informativa privacy e contratto con il ristoratore (trattiamo la sua email).
- Copie di sicurezza anche fuori dalla VPS.

**Prima di mettere online la landing**

- Prezzi veri in `app/landing/content.ts` (oggi sono inventati), poi `samplePrices` a `false`.
- Modulo di contatto collegato: oggi controlla i campi ma non spedisce nulla. Servono il recapito di chi riceve le richieste e l'informativa privacy.
- Togliere `noindex` da `app/composables/useLandingHead.ts` e aggiungere i dati legali in fondo alla pagina.
- Clienti veri, con il loro consenso, in `app/landing/content.ts` (oggi sono inventati), poi `sampleClients` a `false`. Compaiono nella fascia, negli esempi e in `/clienti`. Le schermate in `public/landing` sono fatte a 390 × 844 dai template veri; le foto vengono da Unsplash.
