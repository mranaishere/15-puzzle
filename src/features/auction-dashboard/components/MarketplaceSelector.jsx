import React from 'react';

const MarketplaceSelector = ({ marketplaces, selected, onToggle }) => {
  return (
    <section className="panel marketplace-panel">
      <div className="panel-heading">
        <div>
          <h3>Marketplaces</h3>
          <p className="subtle-text">
            Toggle sources to focus on the venues that matter for your strategy.
          </p>
        </div>
      </div>

      <div className="marketplace-list">
        {marketplaces.map(source => {
          const isActive = selected.includes(source.id);
          return (
            <button
              key={source.id}
              type="button"
              className={`marketplace-card ${isActive ? 'marketplace-card--active' : ''}`}
              onClick={() => onToggle(source.id)}
            >
              <div className="card-header">
                <div>
                  <p className="eyebrow">{source.typicalLatency} latency</p>
                  <h4>{source.label}</h4>
                </div>
                <span className="pill pill--ghost">
                  {isActive ? 'Included' : 'Tap to include'}
                </span>
              </div>
              <p className="subtle-text">{source.description}</p>
              <p className="meta-row">Min bid · ${source.minimumBid}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default MarketplaceSelector;
