import React from 'react';

const AuctionTable = ({ auctions, loading }) => {
  if (loading) {
    return (
      <section className="panel table-panel">
        <div className="skeleton-table">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton-row" />
          ))}
        </div>
      </section>
    );
  }

  if (!auctions.length) {
    return (
      <section className="panel table-panel empty-state">
        <p>No domains match the current filters.</p>
        <p className="subtle-text">
          Expand your price range or enable additional marketplaces to see more inventory.
        </p>
      </section>
    );
  }

  return (
    <section className="panel table-panel">
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Domain</th>
              <th>Source</th>
              <th>Price / bids</th>
              <th>Metrics</th>
              <th>Ends</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {auctions.map(auction => (
              <tr key={auction.id}>
                <td>
                  <div className="domain-cell">
                    <p className="domain-name">{auction.domain}</p>
                    {auction.categories.length ? (
                      <p className="subtle-text small">{auction.categories.join(' · ')}</p>
                    ) : null}
                  </div>
                </td>
                <td>
                  <span className="pill pill--ghost">{auction.sourceLabel}</span>
                </td>
                <td>
                  <p className="domain-price">{formatPrice(auction.price)}</p>
                  <p className="subtle-text small">{auction.bids} bids</p>
                </td>
                <td>
                  <p className="metric-line">
                    Authority <strong>{auction.authority || 0}</strong>
                  </p>
                  <p className="metric-line">
                    Traffic <strong>{formatNumber(auction.traffic)}</strong>
                  </p>
                  <p className="metric-line">
                    Backlinks <strong>{formatNumber(auction.backlinks)}</strong>
                  </p>
                </td>
                <td>
                  <p>{formatEnds(auction.endsAt)}</p>
                  <p className="subtle-text small">Score {auction.score}</p>
                </td>
                <td>
                  <a
                    className="btn btn-link"
                    href={auction.marketplaceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open auction
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

const formatPrice = value => {
  if (!value) {
    return '$0';
  }
  return `$${value.toLocaleString()}`;
};

const formatNumber = value => {
  if (!value) {
    return '—';
  }
  if (value > 999) {
    return `${(value / 1000).toFixed(1)}k`;
  }
  return value.toString();
};

const formatEnds = endsAt => {
  if (!endsAt) {
    return 'TBD';
  }
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) {
    return 'Closed';
  }
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  if (hours > 48) {
    return new Date(endsAt).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  return `${hours}h ${minutes}m`;
};

export default AuctionTable;
