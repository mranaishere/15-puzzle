import { useCallback, useState } from 'react';
import { MARKETPLACE_SOURCES } from '../../../config/marketplaceConfig';

export const TLD_OPTIONS = ['.com', '.net', '.org', '.io', '.ai', '.co'];

const BASE_FILTERS = {
  query: '',
  tlds: [],
  minPrice: 0,
  maxPrice: 5000,
  minAuthority: 0,
  minTraffic: 0,
  sortBy: 'endingSoon',
  marketplaces: MARKETPLACE_SOURCES.map(source => source.id)
};

export const DEFAULT_FILTERS = BASE_FILTERS;

const createDefaultFilters = () => ({
  ...BASE_FILTERS,
  tlds: [...BASE_FILTERS.tlds],
  marketplaces: [...BASE_FILTERS.marketplaces]
});

export const useAuctionSearch = () => {
  const [filters, setFilters] = useState(() => createDefaultFilters());

  const updateFilter = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const toggleTld = useCallback(tld => {
    setFilters(prev => {
      const exists = prev.tlds.includes(tld);
      return {
        ...prev,
        tlds: exists ? prev.tlds.filter(item => item !== tld) : [...prev.tlds, tld]
      };
    });
  }, []);

  const toggleMarketplace = useCallback(id => {
    setFilters(prev => {
      const exists = prev.marketplaces.includes(id);
      const next = exists
        ? prev.marketplaces.filter(item => item !== id)
        : [...prev.marketplaces, id];

      return {
        ...prev,
        marketplaces: next.length ? next : prev.marketplaces
      };
    });
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(createDefaultFilters());
  }, []);

  return { filters, updateFilter, toggleTld, toggleMarketplace, resetFilters };
};
