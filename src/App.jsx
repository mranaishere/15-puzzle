import React from 'react';

import '@Styles/app.scss';

import AuctionDashboard from './features/auction-dashboard/AuctionDashboard';

const App = () => (
  <div className="app-shell">
    <AuctionDashboard />
  </div>
);

export default App;
