# Expired Domain Auction Tool

A single-pane dashboard for monitoring expired domain auctions from GoDaddy, Namecheap, DropCatch and other marketplaces. Quickly filter by price, traffic, authority or TLD, spot high quality inventory, and jump directly into each auction before the timer runs out.

![Dashboard screenshot](./screenshots/game-logo.png)

## Key features
- **Unified inventory** – aggregates marketplace feeds and normalises price, metrics and timing data.
- **Powerful filtering** – keyword search, min/max price, traffic, authority and TLD chips.
- **Marketplace toggles** – enable/disable GoDaddy, Namecheap or DropCatch with one click to focus on your strategy.
- **Opportunity scoring** – lightweight score combines authority, traffic, backlinks and price.
- **Insight cards** – live statistics for total matches, average price, high-authority counts and 24h expirations.
- **API-first design** – swapping the mocked data with production APIs only requires updating one config file.

## Getting started
```bash
npm install
npm start
```
Parcel will boot the dev server at `http://localhost:1234`.

## Configuring marketplace APIs
Marketplace metadata lives in `src/config/marketplaceConfig.js`. Each entry includes the label, documentation link, latency expectations and the key that maps to our sample data. To wire up real APIs:

1. Replace `apiUrl: null` with the authenticated endpoint for the marketplace.
2. Add required headers or query params (tokens, partner IDs, etc.).
3. Ensure the remote payload returns an array or an object with an `auctions` field. Each item should contain fields similar to the following sample:
   ```json
   {
     "domain": "brandpulse.com",
     "price": 1240,
     "bids": 12,
     "traffic": 2800,
     "authority": 32,
     "endsAt": "2025-11-26T18:40:00Z",
     "marketplaceUrl": "https://auctions.godaddy.com/..."
   }
   ```
4. Restart the dev server. When live data is flowing, the yellow "Sample data" warnings disappear automatically.

Until real APIs are available the app falls back to curated sample payloads defined in `src/data/sampleAuctions.js`, while still simulating network latency and error handling.

## Project layout
```
src/
├─ App.jsx                      # Root component, renders the dashboard
├─ assets/styles/app.scss       # Global layout and theme styles
├─ config/marketplaceConfig.js  # Marketplace metadata & docs links
├─ data/sampleAuctions.js       # Mocked marketplace payloads
├─ features/auction-dashboard/
│  ├─ AuctionDashboard.jsx      # Page-level composition
│  ├─ components/               # Header, filters, stats, table, status banner
│  └─ hooks/                    # Data loading & filter state hooks
└─ services/auctionApi.js       # Fetches + normalises auction data
```

## Next steps
- Persist user filters (localStorage) so preferred criteria stick between sessions.
- Add watchlists/alerts for domains that match target metrics.
- Plug in real APIs (GoDaddy Auctions, Namecheap Marketplace, DropCatch) via the config file.
- Export filtered results as CSV for deeper analysis.

## License
MIT © Shubham Singh
