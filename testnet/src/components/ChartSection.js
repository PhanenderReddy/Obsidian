import React from 'react';
import './ChartSection.css';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const ChartSection = ({ timeframe, setTimeframe }) => {
  const chartData = [
    { date: '11/18/23', balance: 95000 },
    { date: '11/19/23', balance: 98000 },
    { date: '11/20/23', balance: 102000 },
    { date: '11/21/23', balance: 105000 },
    { date: '11/22/23', balance: 103000 },
    { date: '11/23/23', balance: 100000 },
    { date: '11/24/23', balance: 96000 },
    { date: '11/25/23', balance: 92000 },
    { date: '11/26/23', balance: 88000 },
    { date: '11/27/23', balance: 108084 }
  ];

  return (
    <div className="chart-section">
      <div className="chart-header">
        <h2>Account Balance History</h2>
        <div className="timeframe-buttons">
          <button
            className={`timeframe-btn ${timeframe === 'day' ? 'active' : ''}`}
            onClick={() => setTimeframe('day')}
          >
            Day
          </button>
          <button
            className={`timeframe-btn ${timeframe === 'week' ? 'active' : ''}`}
            onClick={() => setTimeframe('week')}
          >
            Week
          </button>
          <button
            className={`timeframe-btn ${timeframe === 'month' ? 'active' : ''}`}
            onClick={() => setTimeframe('month')}
          >
            Month
          </button>
          <button className="timeframe-btn custom">Custom</button>
        </div>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis 
              dataKey="date" 
              stroke="rgba(255,255,255,0.5)"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="rgba(255,255,255,0.5)"
              style={{ fontSize: '12px' }}
              tickFormatter={(value) => `$${value / 1000}k`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(20, 20, 40, 0.95)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '8px',
                color: '#fff'
              }}
              formatter={(value) => `$${value.toLocaleString()}`}
            />
            <Line
              type="monotone"
              dataKey="balance"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ChartSection;
