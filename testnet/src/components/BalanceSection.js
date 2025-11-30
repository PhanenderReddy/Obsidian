import React from 'react';
import './BalanceSection.css';

const BalanceSection = () => {
  return (
    <div className="balance-section">
      <div className="balance-card">
        <div className="balance-header">
          <h2>Account Balance</h2>
          <span className="badge">PREMIUM</span>
        </div>
        <div className="balance-info">
          <div className="balance-amount">$108,084.38</div>
          <div className="balance-details">
            <span className="equity">Equity: $108,084.38</span>
            <span className="profit">Profit: $10,971</span>
          </div>
        </div>
      </div>

      <div className="info-cards">
        <div className="info-card">
          <label>Account Type</label>
          <span>Student</span>
        </div>
        <div className="info-card">
          <label>Phase</label>
          <span>Phase 1</span>
        </div>
        <div className="info-card">
          <label>Account size</label>
          <span>$100,000.00</span>
        </div>
        <div className="info-card">
          <label>Start trade period</label>
          <span>Nov 18, 2023</span>
        </div>
        <div className="info-card">
          <label>End trade period</label>
          <span>Dec 1, 2023</span>
        </div>
      </div>
    </div>
  );
};

export default BalanceSection;
