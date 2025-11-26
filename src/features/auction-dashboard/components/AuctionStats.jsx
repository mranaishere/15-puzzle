import React from 'react';

const StatCard = ({ label, value, helper }) => (
  <div className="stat-card">
    <p className="stat-label">{label}</p>
    <p className="stat-value">{value}</p>
    {helper && <p className="subtle-text">{helper}</p>}
  </div>
);

const AuctionStats = ({ stats, breakdown }) => {
  const marketplaceItems = Object.values(breakdown || {});
  const totalValue =
    stats && typeof stats.total === 'number' ? stats.total.toLocaleString() : '0';
  const filteredOut =
    stats && typeof stats.filteredOut === 'number' ? stats.filteredOut : 0;

  return (
    <section className="panel stats-panel">
      <div className="stats-grid">
        <StatCard
          label="Total matches"
          value={totalValue}
          helper={
            stats && stats.total
              ? `${filteredOut} filtered out`
              : 'Adjust filters to see more inventory'
          }
        />
        <StatCard
          label="Average price"
          value={stats.avgPrice ? `$${stats.avgPrice.toLocaleString()}` : '$0'}
          helper="USD"
        />
        <StatCard
          label="Median authority"
          value={stats.medianAuthority || 0}
          helper="Moz DA / Ahrefs DR"
        />
        <StatCard
          label="Ending in 24h"
          value={stats.endingSoon || 0}
          helper="Time-sensitive auctions"
        />
        <StatCard
          label="High-authority"
          value={stats.highAuthority || 0}
          helper={'>35 authority score'}
        />
      </div>

      <div className="marketplace-breakdown">
        {marketplaceItems.map(item => (
          <div key={item.id} className="breakdown-row">
            <div>
              <p>{item.label}</p>
              {item.usedFallback ? (
                <p className="warning-text">Sample data</p>
              ) : (
                <p className="subtle-text">Synced · {formatRelative(item.lastSync)}</p>
              )}
            </div>
            <span className="pill pill--solid">{item.total} names</span>
          </div>
        ))}
      </div>
    </section>
  );
};

const formatRelative = timestamp => {
  if (!timestamp) {
    return 'pending';
  }
  const diff = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
};

export default AuctionStats;
