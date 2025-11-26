import { MARKETPLACE_MAP } from '../config/marketplaceConfig';
import { SAMPLE_MARKETPLACE_DATA } from '../data/sampleAuctions';

const coalesce = (...values) => {
  for (let index = 0; index < values.length; index += 1) {
    const value = values[index];
    if (value !== undefined && value !== null) {
      return value;
    }
  }
  return undefined;
};

const normalizeAuction = (raw, sourceId) => {
  const source = MARKETPLACE_MAP[sourceId];
  const domain = (raw.domain || raw.name || 'unknown-domain.test').toLowerCase();
  const tldMatch = domain.match(/\.[^.]+$/);
  const tld = (tldMatch ? tldMatch[0] : '').toLowerCase();

  const price = Number(
    coalesce(raw.price, raw.currentPrice, raw.buyNowPrice, raw.startingPrice, 0) || 0
  );

  return {
    id: `${sourceId}-${domain}-${raw.endsAt || raw.expiryDate || raw.closeTime || ''}`,
    domain,
    tld: tld || `.${domain.split('.').pop()}`,
    sourceId,
    sourceLabel: (source && source.label) || sourceId,
    price,
    buyNowPrice: raw.buyNowPrice ? Number(raw.buyNowPrice) : null,
    bids: Number(coalesce(raw.bids, raw.bidCount, 0) || 0),
    traffic: Number(coalesce(raw.traffic, raw.estimatedTraffic, 0) || 0),
    backlinks: Number(coalesce(raw.backlinks, raw.refDomains, 0) || 0),
    authority: Number(coalesce(raw.authority, raw.domainAuthority, raw.dr, 0) || 0),
    age: Number(coalesce(raw.age, raw.domainAge, 0) || 0),
    endsAt: raw.endsAt
      ? new Date(raw.endsAt).toISOString()
      : raw.expiryDate
      ? new Date(raw.expiryDate).toISOString()
      : raw.closeTime
      ? new Date(raw.closeTime).toISOString()
      : null,
    marketplaceUrl: raw.marketplaceUrl || raw.url || raw.link || '#',
    categories: raw.categories || [],
    reserveMet: Boolean(
      typeof raw.reserveMet === 'boolean' ? raw.reserveMet : raw.reserve_status === 'met'
    ),
    status: raw.status || 'auction',
    notes: raw.notes || null,
    score: calculateOpportunityScore({
      authority: Number(coalesce(raw.authority, raw.domainAuthority, 0) || 0),
      traffic: Number(coalesce(raw.traffic, 0) || 0),
      backlinks: Number(coalesce(raw.backlinks, 0) || 0),
      price
    })
  };
};

const calculateOpportunityScore = ({ authority, traffic, backlinks, price }) => {
  const safePrice = price || 1;
  const authorityScore = authority * 1.6;
  const trafficScore = Math.min(traffic / 120, 30);
  const backlinkScore = Math.min(backlinks / 40, 20);
  const pricePenalty = Math.min(safePrice / 5000, 20);

  return Number(
    (authorityScore + trafficScore + backlinkScore - pricePenalty).toFixed(1)
  );
};

const simulateNetworkDelay = (signal, ms = 350) =>
  new Promise((resolve, reject) => {
    const timeout = setTimeout(resolve, ms + Math.random() * 250);
    if (signal) {
      signal.addEventListener('abort', () => {
        clearTimeout(timeout);
        reject(new DOMException('Aborted', 'AbortError'));
      });
    }
  });

const fetchFromSample = async (sourceId, signal) => {
  await simulateNetworkDelay(signal);
  const sampleBucket = SAMPLE_MARKETPLACE_DATA[sourceId];

  if (!sampleBucket) {
    return { auctions: [], usedFallback: false };
  }

  const auctions = sampleBucket.auctions.map(auction =>
    normalizeAuction(auction, sourceId)
  );

  return {
    auctions,
    usedFallback: true,
    lastSync: sampleBucket.updatedAt || new Date().toISOString()
  };
};

const fetchFromApi = async (source, signal) => {
  if (!source.apiUrl) {
    return fetchFromSample(source.id, signal);
  }

  const response = await fetch(source.apiUrl, {
    signal,
    headers: {
      'Content-Type': 'application/json',
      ...source.headers
    }
  });

  if (!response.ok) {
    throw new Error(
      `Request to ${source.label} failed with status ${response.status}`
    );
  }

  const payload = await response.json();
  const auctionsPayload = Array.isArray(payload)
    ? payload
    : payload.auctions || payload.items || [];

  const auctions = auctionsPayload.map(item => normalizeAuction(item, source.id));

  return {
    auctions,
    usedFallback: false,
    lastSync: payload.updatedAt || new Date().toISOString()
  };
};

export const fetchDomainAuctions = async ({ marketplaceIds, signal } = {}) => {
  const requested = (marketplaceIds && marketplaceIds.length
    ? marketplaceIds
    : Object.keys(MARKETPLACE_MAP)
  ).filter(id => MARKETPLACE_MAP[id]);

  const results = await Promise.all(
    requested.map(async id => {
      const source = MARKETPLACE_MAP[id];
      if (!source) {
        return null;
      }

      try {
        return await fetchFromApi(source, signal);
      } catch (error) {
        if (!source.sampleDataKey) {
          throw error;
        }

        const fallback = await fetchFromSample(id, signal);
        return {
          ...fallback,
          error,
          recoveredWithSample: true
        };
      }
    })
  );

  const mapped = results
    .map((result, index) => {
      if (!result) {
        return null;
      }

      const sourceId = requested[index];
      const source = MARKETPLACE_MAP[sourceId];

      return {
        sourceId,
        sourceLabel: source.label,
        auctions: result.auctions,
        usedFallback: result.usedFallback || Boolean(result.recoveredWithSample),
        lastSync: result.lastSync,
        error: result.error || null
      };
    })
    .filter(Boolean);

  const aggregated = mapped.flatMap(chunk => chunk.auctions);

  return {
    auctions: aggregated.sort((a, b) => {
      const dateA = a.endsAt ? new Date(a.endsAt).getTime() : Infinity;
      const dateB = b.endsAt ? new Date(b.endsAt).getTime() : Infinity;
      return dateA - dateB;
    }),
    warnings: mapped
      .filter(chunk => chunk.usedFallback)
      .map(
        chunk =>
          `${chunk.sourceLabel} is using sample data. Configure an API URL to enable live sync.`
      ),
    perMarketplace: mapped.reduce((acc, chunk) => {
      acc[chunk.sourceId] = {
        id: chunk.sourceId,
        label: chunk.sourceLabel,
        total: chunk.auctions.length,
        lastSync: chunk.lastSync,
        usedFallback: chunk.usedFallback
      };
      return acc;
    }, {})
  };
};
