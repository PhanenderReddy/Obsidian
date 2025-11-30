import React from 'react';
import '../styles/Rewards.css';

const Rewards = () => {
  return (
    <div className="rewards-page">
      <div className="rewards-container">
        <h1>🎯 Trading Rewards</h1>
        <div className="rewards-grid">
          <div className="reward-card">
            <div className="reward-icon">🥇</div>
            <h3>Beginner Trader</h3>
            <p>Complete 5 successful trades</p>
            <button className="claim-btn">Claim Reward</button>
          </div>
          <div className="reward-card">
            <div className="reward-icon">🏆</div>
            <h3>Consistent Performer</h3>
            <p>Maintain 70% win rate for a week</p>
            <button className="claim-btn">Claim Reward</button>
          </div>
          <div className="reward-card">
            <div className="reward-icon">💎</div>
            <h3>Market Master</h3>
            <p>Reach top 10 in leaderboard</p>
            <button className="claim-btn">Claim Reward</button>
          </div>
        </div>
        <div className="rewards-stats">
          <h2>Your Progress</h2>
          <div className="progress-bar">
            <div className="progress" style={{ width: '45%' }}></div>
          </div>
          <p>Complete more challenges to unlock exclusive rewards!</p>
        </div>
      </div>
    </div>
  );
};

export default Rewards;
