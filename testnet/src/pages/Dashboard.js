import React, { useState } from 'react';
import '../styles/Dashboard.css';
import BalanceSection from '../components/BalanceSection';
import ChartSection from '../components/ChartSection';
import TradingObjectives from '../components/TradingObjectives';
import BottomMetrics from '../components/BottomMetrics';

const Dashboard = () => {
  const [timeframe, setTimeframe] = useState('month');

  return (
    <div className="dashboard-page">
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
