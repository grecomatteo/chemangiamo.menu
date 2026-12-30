import type { TemplateKey } from '../../shared/theme'

/** Tutto ciò che cambia spesso nella landing: prezzi, clienti, template, passi e domande. */

/** Diventa true il giorno del lancio: da quel momento Google e le AI possono mostrare il sito. Cosa serve prima: docs/piano.md. */
export const launched = false

/** Prezzi inventati: da sostituire prima di andare online, poi `samplePrices` diventa false. */
export const samplePrices = true
export interface Plan { name: string, price: string, text: string, includes?: string, groups: { title?: string, items: string[] }[] }
/**
 * Cosa comprende ogni pacchetto. Solo voci vere: chi paga deve trovare quello che legge.
 * Se cambia il servizio cambia l'elenco, e viceversa: chi prepara un cliente segue docs/nuovo-cliente.md.
 */
export const plans: Plan[] = [
  {
    name: 'Assaggio', price: '15', text: 'Il menu digitale completo. I piatti li carichi tu, anche dal telefono.',
    groups: [
      { title: 'Per chi si siede', items: [
        'Si apre dal QR code, senza scaricare app',
        'Copertina con foto, logo e nome del locale',
        'Una foto per ogni piatto',
        'Descrizione e ingredienti',
        'Più formati e prezzi, come calice e bottiglia',
        'I 14 allergeni di legge, piatto per piatto',
        'Piatti vegetariani, vegani e piccanti segnalati',
        'Ricerca per piatto o ingrediente',
        'Coperto e note scritti in chiaro',
        'Indirizzo sulla mappa, orari e Instagram',
        'Telefono da toccare per chiamare',
        'Nessun banner sui cookie da chiudere',
      ] },
      { title: 'Per te in cucina e in sala', items: [
        'Prezzi da cambiare in pochi secondi',
        'Piatto esaurito con un tocco',
        'Piatti di stagione da nascondere e rimettere',
        'Ordine dei piatti da spostare con il dito',
        'Foto scattate e caricate dal telefono',
        'Menu intero incollato da Word o da un PDF',
        'Tutti i piatti e le categorie che ti servono',
        'Gestione dal telefono, dal tablet e dal computer',
        'Icona del tuo locale sulla schermata Home',
      ] },
      { title: 'Compreso nel prezzo', items: [
        'Indirizzo con il tuo nome: iltuolocale.chemangiamo.menu',
        'QR code pronto da stampare, anche per il tipografo',
        'Il QR code resta lo stesso anche se cambi il menu',
        'Foto e nome del locale quando mandi il link su WhatsApp',
        'Menu che Google può trovare e mostrare',
        'Spazio online, aggiornamenti e connessione protetta',
        'Copia di sicurezza ogni giorno',
        'Fascia Che Mangiamo in fondo al menu',
      ] },
    ],
  },
  {
    name: 'Degustazione', price: '29', text: 'Ci mandi il menu e te lo consegniamo pronto, con i colori del tuo locale.', includes: 'Tutto Assaggio, più:',
    groups: [{ items: [
      'Carichiamo noi piatti, descrizioni e prezzi',
      'Inseriamo noi gli allergeni che ci indichi',
      'Mettiamo le tue foto al piatto giusto',
      'Sistemiamo noi logo e copertina',
      'I colori del tuo locale, controllati perché si leggano bene',
      'Caratteri scelti per il tuo stile',
      'Scegli tra i nostri stili pronti, come Tinte, Giostra e Manifesto',
      'Con Storie i piatti scorrono a tutto schermo, come i video sui social',
      'Lo proviamo noi su telefono e computer',
      'Lo guardi e lo approvi prima che vada online',
      'Installiamo la gestione sul tuo telefono e la proviamo insieme',
      'Al posto della fascia, solo una piccola firma',
    ] }],
  },
  {
    name: 'Alla carta', price: '49', text: 'Un menu disegnato da zero, partendo dal tuo logo e dalle tue foto.', includes: 'Tutto Degustazione, più:',
    groups: [{ items: [
      'Grafica solo tua, che nessun altro locale usa',
      'Copertina disegnata sulla tua foto e sul tuo logo',
      'Impaginazione pensata per i tuoi piatti',
      'Decidiamo insieme quali piatti mettere in evidenza',
      'Il carattere del tuo marchio, se hai la licenza per il web',
      'Movimenti e dettagli disegnati apposta',
      'Resta tuo: se cambiamo lo stile degli altri menu, il tuo non si muove',
    ] }],
  },
]

/**
 * Clienti mostrati nella fascia, negli esempi (i primi quattro) e nella pagina /clienti.
 * Ora sono inventati e puntano alle schede demo in clienti/. Con i clienti veri: chiedere il consenso,
 * cambiare l'elenco e mettere `sampleClients` a false.
 * In public/landing servono <image>-copertina.webp, <image>-menu.webp e <image>-nome.svg o .png
 * (nero su trasparente). Le schermate sono 390 × 844, ridotte a 520 px.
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

/**
 * Template mostrati nella landing e nella pagina /template. Solo quelli già costruiti.
 * Per aggiungerne uno: una voce qui e, in public/landing, <image>-copertina.webp e <image>-menu.webp della sua demo.
 * `site` è un locale inventato in clienti/ che usa quel template, anche se non è nell'elenco dei clienti.
 */
export const styles: Style[] = [
  {
    template: 'vetrina', name: 'Vetrina', text: 'I piatti in una griglia di schede, con le categorie sempre in alto.', needs: 'Va bene anche con poche foto.',
    site: 'demo-sushimaro', image: 'sushimaro', place: 'Sushimarò, sushi bar', background: '#bfe3e0', color: '#10202b',
  },
  {
    template: 'storie', name: 'Storie', text: 'Un piatto per schermata, da scorrere come i video sui social.', needs: 'Serve una bella foto di quasi tutti i piatti.',
    site: 'demo-brinami', image: 'brinami', place: 'Brinamì, gelateria', background: '#ffb3c8', color: '#3a0d20',
  },
  {
    template: 'tinte', name: 'Tinte', text: 'Ogni piatto su un colore pieno, con la foto che esce dal bordo.', needs: 'Meglio con le foto, anche semplici.',
    site: 'demo-sottosopra', image: 'sottosopra', place: 'Sottosopra, pizzeria', background: '#e8452f', color: '#2b0d08',
  },
  {
    template: 'giostra', name: 'Giostra', text: 'Un piatto alla volta, gigante, da sfogliare di lato sul bancone.', needs: 'Servono le foto dei piatti forti.',
    site: 'demo-mordilungo', image: 'mordilungo', place: 'Mordilungo, hamburgeria', background: '#2242bd', color: '#fff3dd',
  },
  {
    template: 'divisori', name: 'Divisori', text: 'Ogni categoria è un foglio colorato, con le linguette sotto il pollice.', needs: 'Con o senza foto.',
    site: 'demo-pinnagialla', image: 'pinnagialla', place: 'Pinnagialla, ristorante di pesce', background: '#0f5563', color: '#f6f1e6',
  },
  {
    template: 'manifesto', name: 'Manifesto', text: 'Solo lettere e due colori. Tocchi un nome e si apre la descrizione.', needs: 'Le foto non servono.',
    site: 'demo-tirabuio', image: 'tirabuio', place: 'Tirabuio, wine bar', background: '#f6b9d3', color: '#64092a',
  },
]
export interface Style { template: TemplateKey, name: string, text: string, needs: string, site: string, image: string, place: string, background: string, color: string }

export const styleOf = (template: TemplateKey) => styles.find(style => style.template === template)!

/**
 * Lo stile consigliato per ogni tipo di locale, e l'alternativa quando le foto o il menu sono diversi dal solito.
 * `name` completa "Ho", `many` completa "Ideale per". Vale anche per noi quando prepariamo un cliente nuovo.
 */
export interface Venue { name: string, many: string, best: TemplateKey, why: string, when: string, other: TemplateKey }
export const venues: Venue[] = [
  { name: 'una pizzeria', many: 'pizzerie', best: 'tinte', why: 'La pizza esce dal bordo e si riconosce subito.', when: 'Se le pizze sono tantissime', other: 'vetrina' },
  { name: 'un’hamburgeria', many: 'hamburgerie', best: 'giostra', why: 'Un panino alla volta, grande quanto lo schermo.', when: 'Se il menu è lungo', other: 'vetrina' },
  { name: 'un ristorante', many: 'ristoranti', best: 'divisori', why: 'Antipasti, primi e vini hanno un foglio ciascuno.', when: 'Se hai belle foto di quasi tutto', other: 'storie' },
  { name: 'una trattoria', many: 'trattorie', best: 'divisori', why: 'Va bene anche senza foto, e dai primi ai dolci basta un tocco.', when: 'Se il menu è corto', other: 'manifesto' },
  { name: 'un sushi bar', many: 'sushi bar', best: 'vetrina', why: 'Tanti pezzi piccoli si scelgono meglio in una griglia.', when: 'Se hai pochi piatti e foto molto belle', other: 'storie' },
  { name: 'uno street food', many: 'street food', best: 'giostra', why: 'Pochi piatti forti, da sfogliare in piedi con una mano.', when: 'Se le foto sono semplici', other: 'tinte' },
  { name: 'un bar', many: 'bar', best: 'divisori', why: 'Colazioni, panini e aperitivi restano separati.', when: 'Se hai le foto dei prodotti', other: 'vetrina' },
  { name: 'una gelateria', many: 'gelaterie', best: 'storie', why: 'Coni e coppe si vedono a tutto schermo.', when: 'Se vuoi un menu più colorato', other: 'tinte' },
  { name: 'una pasticceria', many: 'pasticcerie', best: 'vetrina', why: 'I dolci stanno in fila, come nel banco.', when: 'Se ogni dolce ha una bella foto', other: 'storie' },
  { name: 'un forno', many: 'forni', best: 'vetrina', why: 'Pane, focacce e biscotti si confrontano a colpo d’occhio.', when: 'Se non hai foto', other: 'divisori' },
  { name: 'un cocktail bar', many: 'cocktail bar', best: 'manifesto', why: 'I nomi sono grandi e si leggono anche a luci basse.', when: 'Se fotografi ogni drink', other: 'storie' },
  { name: 'un’enoteca', many: 'enoteche', best: 'manifesto', why: 'Contano i nomi e i calici, non le foto.', when: 'Se la carta dei vini è lunga', other: 'divisori' },
  { name: 'un pub', many: 'pub', best: 'tinte', why: 'Panini e birre su colori accesi.', when: 'Se le birre sono tante', other: 'divisori' },
  { name: 'una braceria', many: 'bracerie', best: 'storie', why: 'Un taglio per schermata, con la foto grande.', when: 'Se non hai foto', other: 'divisori' },
  { name: 'un hotel', many: 'hotel', best: 'divisori', why: 'Colazione, bar e cena stanno in un menu solo.', when: 'Se servi soprattutto snack', other: 'vetrina' },
  { name: 'un lido', many: 'lidi', best: 'vetrina', why: 'Panini, insalate e bibite si scelgono in fretta.', when: 'Se fai anche ristorante', other: 'divisori' },
]
/** "Ideale per pizzerie e pub." */
export const idealFor = (template: TemplateKey) =>
  `Ideale per ${new Intl.ListFormat('it').format(venues.filter(({ best }) => best === template).map(({ many }) => many))}.`

export const steps = [
  { title: 'Ci mandi il menu', text: 'Con il logo e gli allergeni. Le foto anche dopo.' },
  { title: 'Lo prepariamo noi', text: 'Sezioni, prezzi e colori. Tu intanto fai servizio.' },
  { title: 'Lo controlli', text: 'Lo apri sul telefono e ci dici cosa cambiare.' },
  { title: 'Metti il QR sui tavoli', text: 'Da lì in poi lo aggiorni quando vuoi.' },
]

/** Le domande che i ristoratori cercano davvero. La prima frase risponde da sola, così si può citare. */
const [taste, tasting, custom] = plans as [Plan, Plan, Plan]
export const faqs = [
  { question: 'Che cos’è un menu digitale?', answer: 'È il menu del ristorante in una pagina web. Chi si siede inquadra il QR code sul tavolo e legge piatti, prezzi e allergeni sul telefono.' },
  { question: 'Serve scaricare un’app?', answer: 'No. I clienti inquadrano il QR code e il menu si apre nel browser.' },
  { question: 'Quanto costa un menu digitale?', answer: `Da noi parte da ${taste.price} € al mese con ${taste.name}, dove i piatti li carichi tu. ${tasting.name} costa ${tasting.price} € al mese e li carichiamo noi. ${custom.name} costa ${custom.price} € al mese, con un aspetto disegnato da zero.` },
  { question: 'Che differenza c’è con un PDF dietro un QR code?', answer: 'Un PDF sul telefono va ingrandito con le dita e rifatto a ogni modifica. Il nostro menu è già a misura di telefono, ha la ricerca e si corregge in pochi secondi.' },
  { question: 'Chi carica i piatti?', answer: `Con ${taste.name} li carichi tu, anche incollando il testo da Word o da un PDF. Con ${tasting.name} e ${custom.name} li carichiamo noi.` },
  { question: 'Gli allergeni vanno indicati anche nel menu digitale?', answer: 'Sì. Il regolamento europeo 1169/2011 chiede di informare i clienti sui 14 allergeni. Nel menu li segni piatto per piatto, e dove mancano compare l’invito a chiedere al personale.' },
  { question: 'Posso eliminare il menu di carta?', answer: 'Ti consigliamo di no. Anche chi non usa lo smartphone deve poter leggere piatti e prezzi, quindi tieni qualche copia di carta o una lavagna.' },
  { question: 'Il menu si trova anche su Google?', answer: 'Google può leggerlo, perché ha un indirizzo suo con il nome del locale, i piatti e i prezzi. Quando mostrarlo e in che posizione lo decide Google.' },
  { question: 'Si può ordinare dal menu?', answer: 'Per ora no. Il menu si consulta, gli ordini li prende la sala.' },
  { question: 'Non ho foto dei piatti. È un problema?', answer: 'No. Zerbinotti, tra gli esempi, ha solo quella di copertina. Le altre le aggiungi quando le hai.' },
  { question: 'Se cambio un prezzo devo ristampare il QR code?', answer: 'No, il codice resta quello. Porta sempre al menu aggiornato.' },
  { question: 'E se finisco un piatto a metà serata?', answer: 'Lo segni come esaurito dal telefono. Quando torna, togli il segno.' },
]
