import React, { Fragment, useMemo } from 'react';

import DashboardHeader from './components/DashboardHeader';
import FiltersPanel from './components/FiltersPanel';
import MarketplaceSelector from './components/MarketplaceSelector';
import AuctionStats from './components/AuctionStats';
import AuctionTable from './components/AuctionTable';
import StatusBanner from './components/StatusBanner';

import { MARKETPLACE_SOURCES } from '../../config/marketplaceConfig';
import { useAuctionData } from './hooks/useAuctionData';
import { useAuctionSearch } from './hooks/useAuctionSearch';

const AuctionDashboard = () => {
  const { filters, updateFilter, toggleTld, toggleMarketplace, resetFilters } =
    useAuctionSearch();
  const { auctions, loading, error, warnings, perMarketplace, lastUpdated, refresh } =
    useAuctionData(filters.marketplaces);

  const filteredAuctions = useMemo(
    () => applyFilters(auctions, filters),
    [auctions, filters]
  );

  const sortedAuctions = useMemo(
    () => sortAuctions(filteredAuctions, filters.sortBy),
    [filteredAuctions, filters.sortBy]
  );

  const stats = useMemo(
    () => buildStats(auctions, sortedAuctions),
    [auctions, sortedAuctions]
  );

  return (
    <main className="auction-dashboard">
      <DashboardHeader
        onRefresh={refresh}
        loading={loading}
        lastUpdated={lastUpdated}
        activeMarketplaces={MARKETPLACE_SOURCES.filter(source =>
          filters.marketplaces.includes(source.id)
        )}
      />

      {error ? (
        <StatusBanner
          type="error"
          message="We could not retrieve live auction data."
          details={error.message}
          onAction={refresh}
          actionLabel="Retry"
        />
      ) : (
        <Fragment>
          {warnings.map(warning => (
            <StatusBanner key={warning} type="warning" message={warning} />
          ))}
        </Fragment>
      )}

      <div className="dashboard-grid">
        <FiltersPanel
          filters={filters}
          onChange={updateFilter}
          onTldToggle={toggleTld}
          onReset={resetFilters}
        />
        <MarketplaceSelector
          marketplaces={MARKETPLACE_SOURCES}
          selected={filters.marketplaces}
          onToggle={toggleMarketplace}
        />
      </div>

      <AuctionStats stats={stats} breakdown={perMarketplace} />
      <AuctionTable auctions={sortedAuctions} loading={loading} />
    </main>
  );
};

const applyFilters = (auctions, filters) => {
  return auctions.filter(auction => {
    const matchesQuery = filters.query
      ? auction.domain.toLowerCase().includes(filters.query.toLowerCase())
      : true;

    const matchesTld = filters.tlds.length
      ? filters.tlds.includes(auction.tld.toLowerCase())
      : true;

    const matchesPrice =
      auction.price >= filters.minPrice && auction.price <= (filters.maxPrice || Infinity);

    const matchesAuthority = auction.authority >= filters.minAuthority;
    const matchesTraffic = auction.traffic >= filters.minTraffic;

    return matchesQuery && matchesTld && matchesPrice && matchesAuthority && matchesTraffic;
  });
};

const sortAuctions = (auctions, sortBy) => {
  const cloned = [...auctions];
  switch (sortBy) {
    case 'highestAuthority':
      return cloned.sort((a, b) => b.authority - a.authority);
    case 'highestPrice':
      return cloned.sort((a, b) => b.price - a.price);
    case 'lowestPrice':
      return cloned.sort((a, b) => a.price - b.price);
    case 'highestTraffic':
      return cloned.sort((a, b) => b.traffic - a.traffic);
    default:
      return cloned.sort((a, b) => {
        if (!a.endsAt || !b.endsAt) {
          return 0;
        }
        return new Date(a.endsAt) - new Date(b.endsAt);
      });
  }
};

const buildStats = (allAuctions, filteredAuctions) => {
  if (!filteredAuctions.length) {
    return {
      total: 0,
      filteredOut: allAuctions.length,
      avgPrice: 0,
      medianAuthority: 0,
      endingSoon: 0,
      highAuthority: 0
    };
  }

  const prices = filteredAuctions.map(item => item.price);
  const authorities = filteredAuctions.map(item => item.authority || 0).sort((a, b) => a - b);

  const avgPrice = Math.round(prices.reduce((acc, price) => acc + price, 0) / prices.length);

  const medianAuthority = (() => {
    const middle = Math.floor(authorities.length / 2);
    return authorities.length % 2
      ? authorities[middle]
      : Math.round((authorities[middle - 1] + authorities[middle]) / 2);
  })();

  const endingSoon = filteredAuctions.filter(auction => {
    if (!auction.endsAt) return false;
    const diff = new Date(auction.endsAt).getTime() - Date.now();
    return diff > 0 && diff <= 24 * 60 * 60 * 1000;
  }).length;

  const highAuthority = filteredAuctions.filter(auction => auction.authority >= 35).length;

  return {
    total: filteredAuctions.length,
    filteredOut: Math.max(allAuctions.length - filteredAuctions.length, 0),
    avgPrice,
    medianAuthority,
    endingSoon,
    highAuthority
  };
};

export default AuctionDashboard;
