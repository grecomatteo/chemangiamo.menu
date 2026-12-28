/** Tutto ciò che cambia spesso nella landing: prezzi, clienti, passi e domande. */

/** Prezzi inventati: da sostituire prima di andare online, poi `samplePrices` diventa false. */
export const samplePrices = true
export const plans = [
  { name: 'Assaggio', price: '15', text: 'Copertina, menu e QR code. I piatti li carichi tu.' },
  { name: 'Completo', price: '29', text: 'I piatti li carichiamo noi. Colori e caratteri sono quelli del tuo locale.' },
  { name: 'Su misura', price: '49', text: 'Un aspetto disegnato da zero, partendo dal tuo logo e dalle tue foto.' },
]

/**
 * Clienti mostrati nella fascia, negli esempi (i primi quattro) e nella pagina /clienti.
 * Ora sono inventati e puntano alle schede demo in clienti/. Con i clienti veri: chiedere il consenso,
 * cambiare l'elenco e mettere `sampleClients` a false.
 * In public/landing servono <image>-copertina.webp, <image>-nome.svg o .png (nero su trasparente)
 * e, per i primi quattro, <image>-menu.webp. Le schermate sono 390 × 844, ridotte a 520 px.
 */
export const sampleClients = true
export const clients = [
  { site: 'demo-hamburgeria', image: 'hamburgeria', logo: 'png', width: 400, height: 133, name: 'Panmatto', kind: 'Hamburgeria', city: 'Napoli', background: '#1f5b3a', color: '#ffffff' },
  { site: 'demo-cornicetto', image: 'cornicetto', logo: 'svg', width: 424, height: 83, name: 'Cornicetto', kind: 'Pizzeria', city: 'Bari', background: '#ff6a3d', color: '#1c1512' },
  { site: 'demo-zerbinotti', image: 'zerbinotti', logo: 'svg', width: 473, height: 75, name: 'Zerbinotti', kind: 'Osteria', city: 'Lecce', background: '#cfd9c9', color: '#16281f' },
  { site: 'demo-brinami', image: 'brinami', logo: 'svg', width: 377, height: 80, name: 'Brinamì', kind: 'Gelateria', city: 'Rimini', background: '#ffb3c8', color: '#3a0d20' },
  { site: 'demo-sushimaro', image: 'sushimaro', logo: 'svg', width: 771, height: 90, name: 'Sushimarò', kind: 'Sushi', city: 'Livorno', background: '#23364d', color: '#ffffff' },
  { site: 'demo-nonna-dritta', image: 'nonna-dritta', logo: 'svg', width: 672, height: 75, name: 'Nonna Dritta', kind: 'Trattoria', city: 'Bologna', background: '#c8321b', color: '#ffffff' },
  { site: 'demo-fumofiore', image: 'fumofiore', logo: 'svg', width: 380, height: 72, name: 'Fumofiore', kind: 'Braceria', city: 'Perugia', background: '#f2a33a', color: '#191210' },
  { site: 'demo-grano-storto', image: 'grano-storto', logo: 'svg', width: 594, height: 74, name: 'Grano Storto', kind: 'Forno', city: 'Matera', background: '#e3cda9', color: '#2c1a0c' },
]
export type Client = (typeof clients)[number]

export const steps = [
  { title: 'Ci mandi il menu', text: 'Con il logo e gli allergeni. Le foto anche dopo.' },
  { title: 'Lo prepariamo noi', text: 'Sezioni, prezzi e colori. Tu intanto fai servizio.' },
  { title: 'Lo controlli', text: 'Lo apri sul telefono e ci dici cosa cambiare.' },
  { title: 'Metti il QR sui tavoli', text: 'Da lì in poi lo aggiorni quando vuoi.' },
]

export const faqs = [
  { question: 'Serve scaricare un’app?', answer: 'No. I clienti inquadrano il QR code e il menu si apre nel browser.' },
  { question: 'Si può ordinare dal menu?', answer: 'Per ora no. Il menu si consulta, gli ordini li prende la sala.' },
  { question: 'Non ho foto dei piatti. È un problema?', answer: 'No. Zerbinotti, tra gli esempi, ha solo quella di copertina. Le altre le aggiungi quando le hai.' },
  { question: 'Se cambio un prezzo devo ristampare il QR code?', answer: 'No, il codice resta quello. Porta sempre al menu aggiornato.' },
  { question: 'E se finisco un piatto a metà serata?', answer: 'Lo segni come esaurito dal telefono. Quando torna, togli il segno.' },
]
