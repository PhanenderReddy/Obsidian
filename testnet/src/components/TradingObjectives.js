import React from 'react';
import './TradingObjectives.css';
import { AlertCircle, CheckCircle } from 'lucide-react';

const TradingObjectives = () => {
  const objectives = [
    {
      id: 1,
      title: 'Daily Loss Limit',
      current: '$10,887.47',
      max: '$13,611',
      status: 'warning',
      percentage: 80
    },
    {
      id: 2,
      title: 'Max Loss Limit',
      current: '$18,084.38',
      max: '$18,000.00',
      status: 'exceeded',
      percentage: 100.5
    },
    {
      id: 3,
      title: 'Profit Target',
      current: '$0.00',
      max: '$1,000.00',
      status: 'completed',
      percentage: 0
    }
  ];

  return (
    <div className="trading-objectives">
      <div className="objectives-header">
        <h3>Trading Objectives</h3>
        <span className="badge passed">Passed</span>
      </div>

      <div className="objectives-list">
        {objectives.map((obj) => (
          <div key={obj.id} className={`objective-item ${obj.status}`}>
            <div className="objective-header">
              <h4>{obj.title}</h4>
              <span className="icon">
                {obj.status === 'completed' ? (
                  <CheckCircle size={16} />
                ) : (
                  <AlertCircle size={16} />
                )}
              </span>
            </div>
            <div className="objective-value">
              <span className="current">{obj.current}</span>
              <span className="percentage">{obj.percentage}%</span>
            </div>
            <div className="progress-bar">
              <div
                className={`progress-fill ${obj.status}`}
                style={{ width: `${Math.min(obj.percentage, 100)}%` }}
              ></div>
            </div>
            <div className="objective-detail">
              {obj.status === 'completed' ? (
                <>
                  <span>Maximum: {obj.max}</span>
                  <span className="highlight">Threshold at: ${obj.max}</span>
                </>
              ) : (
                <>
                  <span>Maximum: {obj.max}</span>
                  <span className="highlight">Target: ${obj.max}</span>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TradingObjectives;
