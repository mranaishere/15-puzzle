export const MARKETPLACE_SOURCES = [
  {
    id: 'godaddy',
    label: 'GoDaddy Auctions',
    description: 'High-volume expiring domains refreshed every few minutes.',
    apiUrl: null,
    docsUrl: 'https://developer.godaddy.com/doc/endpoint/domains',
    sampleDataKey: 'godaddy',
    typicalLatency: '2-3 min',
    minimumBid: 12
  },
  {
    id: 'namecheap',
    label: 'Namecheap Marketplace',
    description: 'Curated investor listings and closeout inventory.',
    apiUrl: null,
    docsUrl: 'https://www.namecheap.com/support/api/intro/',
    sampleDataKey: 'namecheap',
    typicalLatency: '5 min',
    minimumBid: 5
  },
  {
    id: 'dropcatch',
    label: 'DropCatch',
    description: 'Daily drop auctions with heavy investor attention.',
    apiUrl: null,
    docsUrl: 'https://dropcatch.com/help/api',
    sampleDataKey: 'dropcatch',
    typicalLatency: '1 min',
    minimumBid: 59
  }
];

export const MARKETPLACE_MAP = MARKETPLACE_SOURCES.reduce((acc, source) => {
  acc[source.id] = source;
  return acc;
}, {});
