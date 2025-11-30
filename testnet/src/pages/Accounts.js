import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../styles/Accounts.css';
import ChallengeService from '../lib/challengeService';
import TransactionHistory from '../components/TransactionHistory';

const Accounts = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [challenges, setChallenges] = useState([]);
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [challengeService] = useState(() => new ChallengeService());
  const [notification, setNotification] = useState(null);
  const [showTransactionHistory, setShowTransactionHistory] = useState(false);
  
  useEffect(() => {
    loadChallenges();
    
    // Check for payment success notification
    if (location.state?.paymentSuccess) {
      if (location.state.newChallenge) {
        showNotification('Challenge purchased successfully!', 'success');
      } else if (location.state.saveError) {
        showNotification('Payment successful but failed to save challenge data.', 'warning');
      }
      // Clear the state to prevent showing notification again on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const loadChallenges = () => {
    const userChallenges = challengeService.getChallenges();
    setChallenges(userChallenges);
    if (userChallenges.length > 0 && !selectedChallenge) {
      setSelectedChallenge(userChallenges[0]);
    }
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleStartTrading = () => {
    if (selectedChallenge) {
      navigate('/app/trading', { 
        state: { 
          challenge: selectedChallenge 
        } 
      });
    }
  };

  const handleBuyChallenge = () => {
    navigate('/app/challenge-purchase');
  };

  const handleSelectChallenge = (challenge) => {
    setSelectedChallenge(challenge);
  };

  const handleViewHistory = () => {
    setShowTransactionHistory(true);
  };

  const handleDeleteChallenge = (challengeId) => {
    if (window.confirm('Are you sure you want to delete this challenge?')) {
      const success = challengeService.deleteChallenge(challengeId);
      if (success) {
        // Get the updated challenges list after deletion
        const updatedChallenges = challengeService.getChallenges();
        setChallenges(updatedChallenges);
        
        // Update selected challenge if needed
        if (selectedChallenge?.id === challengeId) {
          setSelectedChallenge(updatedChallenges.length > 0 ? updatedChallenges[0] : null);
        }
        
        showNotification('Challenge deleted successfully', 'success');
      } else {
        showNotification('Failed to delete challenge', 'error');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'completed': return '#3b82f6';
      case 'failed': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  return (
    <div className="accounts-page">
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}
      
      <div className="accounts-container">
        <aside className="accounts-list">
          <div className="accounts-greeting">
            <div className="avatar">P</div>
            <h2>Hey, panni</h2>
            <p>You have {challenges.length} challenge{challenges.length !== 1 ? 's' : ''}</p>
          </div>
          <button className="buy-challenge" onClick={handleBuyChallenge}>🚀 BUY CHALLENGE</button>
          
          <div className="filters">
            <select>
              <option>All Types</option>
              <option>CHALLENGE 1</option>
              <option>CHALLENGE 2</option>
              <option>CHALLENGE 3</option>
            </select>
            <select>
              <option>All States</option>
              <option>Active</option>
              <option>Completed</option>
              <option>Failed</option>
            </select>
            <select>
              <option>All Phases</option>
              <option>Evaluation</option>
              <option>Verification</option>
              <option>Funded</option>
            </select>
          </div>

          {challenges.length === 0 ? (
            <div className="no-accounts">
              <div className="no-icon">📄</div>
              <h4>No challenges purchased yet</h4>
              <p>Buy your first challenge to start your trading journey.</p>
            </div>
          ) : (
            <div className="challenge-list">
              {challenges.map((challenge) => (
                <div
                  key={challenge.id}
                  className={`challenge-item ${selectedChallenge?.id === challenge.id ? 'active' : ''}`}
                  onClick={() => handleSelectChallenge(challenge)}
                >
                  <div className="challenge-header">
                    <h4>{challenge.title}</h4>
                    <span 
                      className="status-badge" 
                      style={{ backgroundColor: getStatusColor(challenge.status) }}
                    >
                      {challenge.status}
                    </span>
                  </div>
                  <div className="challenge-info">
                    <p className="price">{challenge.price}</p>
                    <p className="date">{formatDate(challenge.purchaseDate)}</p>
                  </div>
                  {challenge.progress && (
                    <div className="challenge-progress">
                      <div className="progress-item">
                        <span>Profit:</span>
                        <span className="profit">{challenge.progress.currentProfit}</span>
                      </div>
                      <div className="progress-item">
                        <span>Days:</span>
                        <span>{challenge.progress.tradingDays}</span>
                      </div>
                    </div>
                  )}
                  <button 
                    className="delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteChallenge(challenge.id);
                    }}
                    title="Delete challenge"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          )}
        </aside>

        <main className="accounts-view">
          {selectedChallenge ? (
            <div className="challenge-details">
              <div className="challenge-header-details">
                <h2>{selectedChallenge.title}</h2>
                <div className="challenge-meta">
                  <span 
                    className="status-badge" 
                    style={{ backgroundColor: getStatusColor(selectedChallenge.status) }}
                  >
                    {selectedChallenge.status}
                  </span>
                  <span className="purchase-date">
                    Purchased: {formatDate(selectedChallenge.purchaseDate)}
                  </span>
                  {selectedChallenge.transactionHash && (
                    <span className="tx-hash" title={selectedChallenge.transactionHash}>
                      TX: {selectedChallenge.transactionHash.slice(0, 8)}...
                    </span>
                  )}
                </div>
              </div>

              <div className="challenge-stats">
                <div className="stats-grid">
                  <div className="stat-card">
                    <h4>Current Profit</h4>
                    <p className="stat-value profit">
                      {selectedChallenge.progress?.currentProfit || '0%'}
                    </p>
                  </div>
                  <div className="stat-card">
                    <h4>Current Drawdown</h4>
                    <p className="stat-value drawdown">
                      {selectedChallenge.progress?.currentDrawdown || '0%'}
                    </p>
                  </div>
                  <div className="stat-card">
                    <h4>Trading Days</h4>
                    <p className="stat-value">
                      {selectedChallenge.progress?.tradingDays || 0} / {selectedChallenge.minTradingDays}
                    </p>
                  </div>
                  <div className="stat-card">
                    <h4>Total Trades</h4>
                    <p className="stat-value">
                      {selectedChallenge.progress?.totalTrades || 0}
                    </p>
                  </div>
                  <div className="stat-card">
                    <h4>Win Rate</h4>
                    <p className="stat-value">
                      {selectedChallenge.progress?.winRate || '0%'}
                    </p>
                  </div>
                  <div className="stat-card">
                    <h4>Current Equity</h4>
                    <p className="stat-value equity">
                      {selectedChallenge.progress?.equity || selectedChallenge.price}
                    </p>
                  </div>
                </div>
              </div>

              <div className="challenge-requirements">
                <h3>Challenge Requirements</h3>
                <div className="requirements-grid">
                  <div className="requirement">
                    <span className="label">Profit Target:</span>
                    <span className="value">{selectedChallenge.profitTarget}</span>
                  </div>
                  <div className="requirement">
                    <span className="label">Max Drawdown:</span>
                    <span className="value">{selectedChallenge.maxDrawdown}</span>
                  </div>
                  <div className="requirement">
                    <span className="label">Daily Drawdown:</span>
                    <span className="value">{selectedChallenge.dailyDrawdown}</span>
                  </div>
                  <div className="requirement">
                    <span className="label">Min Trading Days:</span>
                    <span className="value">{selectedChallenge.minTradingDays}</span>
                  </div>
                  <div className="requirement">
                    <span className="label">Profit Split:</span>
                    <span className="value">{selectedChallenge.profitSplit}</span>
                  </div>
                  <div className="requirement">
                    <span className="label">Current Phase:</span>
                    <span className="value phase">{selectedChallenge.progress?.phase || 'Starting'}</span>
                  </div>
                </div>
              </div>

              <div className="challenge-actions">
                <button className="action-btn primary" onClick={handleStartTrading}>Start Trading</button>
                <button className="action-btn" onClick={handleViewHistory}>View History</button>
                <button className="action-btn">Download Report</button>
              </div>
            </div>
          ) : (
            <div className="empty-card">
              <div className="empty-icon">🎁</div>
              <h3>Select a Challenge to View Details</h3>
              <p>Choose a trading challenge from the list to see its detailed information and performance metrics.</p>
              <div className="buy-cta">
                <p>Don't have a challenge yet? Trade up to $300,000 in simulated capital.</p>
                <button className="buy-challenge-cta" onClick={handleBuyChallenge}>🚀 BUY CHALLENGE</button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Transaction History Modal */}
      <TransactionHistory
        isOpen={showTransactionHistory}
        onClose={() => setShowTransactionHistory(false)}
      />
    </div>
  );
};

export default Accounts;
