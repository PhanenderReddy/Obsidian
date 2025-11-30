import React from 'react';
import './BottomMetrics.css';
import { TrendingUp, TrendingDown } from 'lucide-react';

const BottomMetrics = () => {
  const metrics = [
    {
      id: 1,
      title: 'Average Win',
      value: '$1,491.85',
      icon: TrendingUp,
      color: 'green'
    },
    {
      id: 2,
      title: 'Win Ratio',
      value: '72.73%',
      icon: TrendingUp,
      color: 'green'
    },
    {
      id: 3,
      title: 'Average Loss',
      value: '-$2,570.27',
      icon: TrendingDown,
      color: 'red'
    },
    {
      id: 4,
      title: 'Profit Factor',
      value: '1.54',
      icon: TrendingUp,
      color: 'green'
    }
  ];

  return (
    <div className="bottom-metrics">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        return (
          <div key={metric.id} className={`metric-card ${metric.color}`}>
            <div className="metric-header">
              <h3>{metric.title}</h3>
              <Icon size={20} className="metric-icon" />
            </div>
            <div className="metric-value">{metric.value}</div>
          </div>
        );
      })}
    </div>
  );
};

export default BottomMetrics;
