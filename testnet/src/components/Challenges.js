import React, { useState } from 'react';
import '../styles/Challenges.css';
import { Link } from 'react-router-dom';

const Challenges = () => {
  const [selectedOption, setSelectedOption] = useState(1);

  const profitOptions = [
    { id: 1, target: '$400 (8%)', price: '$36' },
    { id: 2, target: '$500 (10%)', price: '$33' }
  ];

  const currentPrice = profitOptions.find(option => option.id === selectedOption).price;

  return (
    <section id="challenges" className="challenges">
      <div className="challenges-container">
        {/* Header Section */}
        <div className="challenges-header">
          <div className="stage-section">
            <h2 className="stage-title">Evaluation Stage</h2>
            <div className="stage-subtitle">
              <span>Student</span>
              <span>&</span>
              <span>Practitioner</span>
            </div>
          </div>
          
          <div className="stage-section">
            <h2 className="stage-title">Master Stage</h2>
            <div className="stage-subtitle">
              <span>Master</span>
            </div>
          </div>
        </div>

        {/* Reward Cycles Section */}
        <div className="reward-cycles">
          <h3 className="reward-title">Reward Cycles:</h3>
          <div className="cycle-grid">
            <div className="cycle-item">
              <span className="cycle-name">Tuesday</span>
              <span className="cycle-percentage">60%</span>
            </div>
            <div className="cycle-item">
              <span className="cycle-name">Bi-weekly</span>
              <span className="cycle-percentage">80%</span>
            </div>
            <div className="cycle-item">
              <span className="cycle-name">On Demand</span>
              <span className="cycle-percentage">90%</span>
            </div>
            <div className="cycle-item">
              <span className="cycle-name">Monthly</span>
              <span className="cycle-percentage">100%</span>
            </div>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="comparison-table">
          <div className="table-header">
            <div></div>
            <div className="column-header">Student</div>
            <div className="column-header">Practitioner</div>
            <div className="column-header">Master</div>
          </div>

          <div className="table-row">
            <div className="row-label">Profit Target</div>
            <div className="row-value">
              <div className="profit-options">
                {profitOptions.map((option) => (
                  <label key={option.id} className="profit-option">
                    <input
                      type="radio"
                      name="profit-target"
                      value={option.id}
                      checked={selectedOption === option.id}
                      onChange={() => setSelectedOption(option.id)}
                    />
                    <span>{option.target}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="row-value">$250 (5%)</div>
            <div className="row-value">-</div>
          </div>

          <div className="table-row">
            <div className="row-label">Maximum Loss</div>
            <div className="row-value">10%</div>
            <div className="row-value">10%</div>
            <div className="row-value">10%</div>
          </div>

          <div className="table-row">
            <div className="row-label">Maximum Daily Loss</div>
            <div className="row-value">5%</div>
            <div className="row-value">5%</div>
            <div className="row-value">5%</div>
          </div>

          <div className="table-row">
            <div className="row-label">Minimum Trading Days</div>
            <div className="row-value">3 days</div>
            <div className="row-value">3 days</div>
            <div className="row-value">-</div>
          </div>

          <div className="table-row">
            <div className="row-label">Leverage</div>
            <div className="row-value">1:100</div>
            <div className="row-value">1:100</div>
            <div className="row-value">1:100</div>
          </div>
        </div>

        {/* Purchase Section */}
        <div className="purchase-section">
          <div className="account-info">
            <span className="account-label">Account size:</span>
            <span className="account-size">5k</span>
          </div>
          <div className="price-info">
            <span className="price-label">Price:</span>
            <span className="price">{currentPrice}</span>
          </div>
          <Link to="/login" className="buy-btn">
            Buy Challenge
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Challenges;
