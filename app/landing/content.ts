/** Tutto ciò che cambia spesso nella landing: contatti, pacchetti, elenco del servizio e domande. */

/** Finché non c'è un contatto, i pulsanti "Scrivici" e la chiusura della pagina non compaiono. */
export const contact: { whatsapp?: string, email?: string } = {}

export interface Plan { name: string, price: string, period?: string, features: string[] }
/** Finché è vuoto, la pagina dice che i prezzi sono in preparazione. */
export const plans: Plan[] = []

export const included = [
  { title: 'Copertina e menu', text: 'Logo, foto, orari, telefono e mappa. Poi i piatti, divisi nelle tue sezioni.' },
  { title: 'Colori e caratteri tuoi', text: 'Partiamo dal logo e dai materiali che usi già nel locale.' },
  { title: 'Primo inserimento', text: 'Piatti, descrizioni e prezzi li carichiamo noi.' },
  { title: 'Accesso per aggiornarlo', text: 'Entri con email e password e cambi piatti, prezzi, foto e ordine.' },
  { title: 'Allergeni', text: 'Li indichi piatto per piatto, insieme a vegano, vegetariano e piccante.' },
  { title: 'QR code', text: 'Pronto da stampare per i tavoli, anche nel formato per il tipografo.' },
]

export const faqs = [
  { question: 'I clienti devono scaricare un’app?', answer: 'No. Inquadrano il QR code e il menu si apre nel browser del telefono.' },
  { question: 'Si può ordinare o pagare dal menu?', answer: 'No, per ora il menu si consulta e basta. Gli ordini li prende il personale, come sempre.' },
  { question: 'Non ho le foto dei piatti. Posso partire lo stesso?', answer: 'Sì. Il menu funziona anche senza foto e puoi aggiungerle più avanti, una alla volta, anche dal telefono.' },
  { question: 'Se cambio i prezzi devo ristampare il QR code?', answer: 'No. Il codice porta sempre allo stesso indirizzo, dove c’è il menu aggiornato.' },
  { question: 'Come gestisco due formati dello stesso piatto?', answer: 'Ogni piatto può avere più prezzi, per esempio calice e bottiglia oppure normale e maxi.' },
  { question: 'E se un piatto finisce durante il servizio?', answer: 'Lo segni come esaurito. Resta nel menu con la scritta “Esaurito”, finché non lo rimetti disponibile.' },
]
