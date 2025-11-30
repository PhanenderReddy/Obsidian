import React, { useState } from 'react';
import './Dashboard.css';
import Header from './Header';
import BalanceSection from './BalanceSection';
import ChartSection from './ChartSection';
import TradingObjectives from './TradingObjectives';
import BottomMetrics from './BottomMetrics';

const Dashboard = () => {
  const [timeframe, setTimeframe] = useState('month');

  return (
    <div className="dashboard">
      <Header />
      <div className="dashboard-content">
        <div className="main-section">
          <BalanceSection />
          <ChartSection timeframe={timeframe} setTimeframe={setTimeframe} />
          <BottomMetrics />
        </div>
        <div className="sidebar">
          <TradingObjectives />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
