import React from 'react';

const DashboardHeader = ({
  onRefresh,
  loading,
  lastUpdated,
  activeMarketplaces = []
}) => {
  const formatted = lastUpdated
    ? new Date(lastUpdated).toLocaleString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        weekday: 'short'
      })
    : 'sync pending';

  return (
    <header className="panel dashboard-header">
      <div>
        <p className="eyebrow">Expired Domain Auction Tool</p>
        <h1>Track GoDaddy, Namecheap & DropCatch auctions in one hub.</h1>
        <p className="subtle-text">
          Filter by price, authority, traffic and ending time to uncover high-quality
          expiring inventory before it disappears.
        </p>
        <div className="active-marketplaces">
          {activeMarketplaces.map(source => (
            <span key={source.id} className="pill pill--solid">
              {source.label}
            </span>
          ))}
        </div>
      </div>
      <div className="header-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={onRefresh}
          disabled={loading}
        >
          {loading ? 'Refreshing…' : 'Refresh data'}
        </button>
        <p className="subtle-text">Last sync · {formatted}</p>
      </div>
    </header>
  );
};

export default DashboardHeader;
