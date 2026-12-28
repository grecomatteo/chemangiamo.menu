/** Tutto ciò che cambia spesso nella landing: prezzi, locali di esempio, elenco del servizio e domande. */

/** Prezzi inventati: da sostituire prima di andare online, poi `samplePrices` diventa false. */
export const samplePrices = true
export const plans = [
  { name: 'Assaggio', price: '15', text: 'Copertina, menu con prezzi e allergeni, QR code. Piatti e foto li carichi tu dal tuo accesso.' },
  { name: 'Completo', price: '29', text: 'Tutto l’Assaggio. In più carichiamo noi il primo menu e usiamo i colori e i caratteri del locale.' },
  { name: 'Su misura', price: '49', text: 'Tutto il Completo, con un aspetto disegnato per te partendo da logo, foto e materiali del locale.' },
]

/** Locali inventati. Le schermate in public/landing vengono dai template veri, a 390 × 844. */
export const examples = [
  { slug: 'panmatto', name: 'Panmatto', kind: 'Hamburgeria', background: '#1f5b3a', color: '#ffffff' },
  { slug: 'cornicetto', name: 'Cornicetto', kind: 'Pizzeria', background: '#ff6a3d', color: '#1c1512' },
  { slug: 'zerbinotti', name: 'Zerbinotti', kind: 'Osteria', background: '#cfd9c9', color: '#16281f' },
  { slug: 'brinami', name: 'Brinamì', kind: 'Gelateria', background: '#ffb3c8', color: '#3a0d20' },
]

export const steps = [
  { title: 'Ci mandi il menu', text: 'Piatti, prezzi, allergeni e logo. Le foto possono arrivare dopo.' },
  { title: 'Lo prepariamo', text: 'Mettiamo in ordine sezioni e piatti e scegliamo colori e caratteri adatti al locale.' },
  { title: 'Lo controlli', text: 'Lo apri sul telefono e ci dici cosa correggere. Prezzi e allergeni li confermi tu.' },
  { title: 'QR sui tavoli', text: 'Stampi il codice e da quel momento il menu lo aggiorni tu, anche dal telefono.' },
]

export const faqs = [
  { question: 'I clienti devono scaricare un’app?', answer: 'No. Inquadrano il QR code e il menu si apre nel browser del telefono.' },
  { question: 'Si può ordinare o pagare dal menu?', answer: 'No, per ora il menu si consulta e basta. Gli ordini li prende il personale, come sempre.' },
  { question: 'Non ho le foto dei piatti. Posso partire lo stesso?', answer: 'Sì. Il menu funziona anche senza foto e puoi aggiungerle più avanti, una alla volta.' },
  { question: 'Se cambio i prezzi devo ristampare il QR code?', answer: 'No. Il codice porta sempre allo stesso indirizzo, dove c’è il menu aggiornato.' },
  { question: 'Come gestisco due formati dello stesso piatto?', answer: 'Ogni piatto può avere più prezzi, per esempio calice e bottiglia oppure normale e maxi.' },
  { question: 'E se un piatto finisce durante il servizio?', answer: 'Lo segni come esaurito. Resta nel menu con la scritta “Esaurito” finché non lo rimetti disponibile.' },
]
