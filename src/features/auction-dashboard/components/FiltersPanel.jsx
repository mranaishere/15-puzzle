import React from 'react';
import { TLD_OPTIONS } from '../hooks/useAuctionSearch';

const FiltersPanel = ({ filters, onChange, onTldToggle, onReset }) => {
  const handleNumberChange = key => event => {
    const value = Number(event.target.value);
    onChange(key, Number.isNaN(value) ? 0 : value);
  };

  return (
    <section className="panel filters-panel">
      <div className="field">
        <label htmlFor="domain-search">Search domain / keyword</label>
        <input
          id="domain-search"
          type="search"
          placeholder="finance, ai, solar, etc."
          value={filters.query}
          onChange={event => onChange('query', event.target.value)}
        />
      </div>

      <div className="field-grid">
        <div className="field">
          <label htmlFor="min-price">Min price ($)</label>
          <input
            id="min-price"
            type="number"
            min="0"
            value={filters.minPrice}
            onChange={handleNumberChange('minPrice')}
          />
        </div>
        <div className="field">
          <label htmlFor="max-price">Max price ($)</label>
          <input
            id="max-price"
            type="number"
            min="0"
            value={filters.maxPrice}
            onChange={handleNumberChange('maxPrice')}
          />
        </div>
        <div className="field">
          <label htmlFor="min-traffic">Min est. traffic</label>
          <input
            id="min-traffic"
            type="number"
            min="0"
            value={filters.minTraffic}
            onChange={handleNumberChange('minTraffic')}
          />
        </div>
        <div className="field">
          <label htmlFor="min-authority">Min authority (DA / DR)</label>
          <input
            id="min-authority"
            type="number"
            min="0"
            max="100"
            value={filters.minAuthority}
            onChange={handleNumberChange('minAuthority')}
          />
        </div>
      </div>

      <div className="field">
        <label>Filter by TLD</label>
        <div className="pill-group">
          {TLD_OPTIONS.map(tld => (
            <button
              key={tld}
              type="button"
              className={`pill ${filters.tlds.includes(tld) ? 'pill--solid' : ''}`}
              onClick={() => onTldToggle(tld)}
            >
              {tld}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label htmlFor="sort-by">Sort by</label>
        <select
          id="sort-by"
          value={filters.sortBy}
          onChange={event => onChange('sortBy', event.target.value)}
        >
          <option value="endingSoon">Ending soon</option>
          <option value="highestAuthority">Highest authority</option>
          <option value="lowestPrice">Lowest price</option>
          <option value="highestPrice">Highest price</option>
          <option value="highestTraffic">Highest traffic</option>
        </select>
      </div>

      <div className="filters-panel__footer">
        <button type="button" className="link" onClick={onReset}>
          Reset filters
        </button>
      </div>
    </section>
  );
};

export default FiltersPanel;
