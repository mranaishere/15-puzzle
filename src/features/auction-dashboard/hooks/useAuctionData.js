import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchDomainAuctions } from '../../../services/auctionApi';

const initialState = {
  auctions: [],
  perMarketplace: {},
  warnings: [],
  loading: false,
  error: null,
  lastUpdated: null
};

export const useAuctionData = marketplaceIds => {
  const [state, setState] = useState(initialState);
  const abortRef = useRef();

  const loadAuctions = useCallback(async () => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const payload = await fetchDomainAuctions({
        marketplaceIds,
        signal: controller.signal
      });

      setState({
        auctions: payload.auctions,
        perMarketplace: payload.perMarketplace,
        warnings: payload.warnings,
        loading: false,
        error: null,
        lastUpdated: new Date().toISOString()
      });
    } catch (error) {
      if (error.name === 'AbortError') {
        return;
      }

      setState(prev => ({
        ...prev,
        loading: false,
        error
      }));
    }
  }, [marketplaceIds]);

  useEffect(() => {
    loadAuctions();

    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [loadAuctions]);

  return {
    ...state,
    refresh: loadAuctions
  };
};
