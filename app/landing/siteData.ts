import { launched, plans, samplePrices } from './content'

/** Chi siamo e cosa vendiamo, per Google e le AI. I prezzi entrano solo quando sono quelli veri. */
export const siteData = (origin: string) => ({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${origin}/#sito`, 'url': `${origin}/`, 'name': 'Che Mangiamo', 'alternateName': 'chemangiamo.menu', 'inLanguage': 'it' },
    { '@type': 'Organization', '@id': `${origin}/#azienda`, 'url': `${origin}/`, 'name': 'Che Mangiamo', 'logo': `${origin}/marchio/icona-app-512.png` },
    {
      '@type': 'Service',
      'name': 'Menu digitale per ristoranti',
      'serviceType': 'Menu digitale con QR code',
      'description': 'Menu digitale con i colori del locale, che si apre dal QR code e si aggiorna dal telefono.',
      'provider': { '@id': `${origin}/#azienda` },
      'areaServed': { '@type': 'Country', 'name': 'Italia' },
      'offers': launched && !samplePrices
        ? plans.map(plan => ({ '@type': 'Offer', 'name': plan.name, 'description': plan.text, 'price': plan.price, 'priceCurrency': 'EUR' }))
        : undefined,
    },
  ],
})
