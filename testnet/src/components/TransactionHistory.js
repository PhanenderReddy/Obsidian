import React, { useState, useEffect } from 'react';
import PaymentHistoryService from '../lib/paymentHistoryService';
import '../styles/TransactionHistory.css';

const TransactionHistory = ({ isOpen, onClose, challengeId = null }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [paymentService] = useState(() => new PaymentHistoryService());

  useEffect(() => {
    if (isOpen) {
      loadTransactionHistory();
    }
  }, [isOpen]);

  const loadTransactionHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await paymentService.getFormattedPaymentHistory();

      if (result.success) {
        setTransactions(result.data);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to load transaction history');
      console.error('Error loading transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      // Could add a toast notification here
      console.log('Copied to clipboard:', text);
    }).catch(err => {
      console.error('Failed to copy:', err);
    });
  };

  const openTransactionExplorer = (txHash, network) => {
    const baseUrl = network === 'mainnet' 
      ? 'https://explorer.aptoslabs.com/txn'
      : 'https://explorer.aptoslabs.com/txn';
    window.open(`${baseUrl}/${txHash}?network=${network}`, '_blank');
  };

  const formatAddress = (address) => {
    if (!address) return 'N/A';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'completed': return '#10b981';
      case 'pending': return '#f59e0b';
      case 'failed': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getNetworkBadgeColor = (network) => {
    return network === 'mainnet' ? '#3b82f6' : '#8b5cf6';
  };

  if (!isOpen) return null;

  return (
    <div className="transaction-history-overlay">
      <div className="transaction-history-modal">
        <div className="transaction-history-header">
          <h2>Transaction History</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="transaction-history-content">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading transaction history...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <div className="error-icon">⚠️</div>
              <p>{error}</p>
              <button className="retry-btn" onClick={loadTransactionHistory}>
                Retry
              </button>
            </div>
          ) : transactions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📄</div>
              <h3>No Transactions Found</h3>
              <p>
                {challengeId 
                  ? 'No payment transactions found for this challenge.'
                  : 'No payment transactions found. Purchase a challenge to see transaction history.'}
              </p>
            </div>
          ) : (
            <div className="transactions-list">
              {transactions.map((transaction) => (
                <div key={transaction.id || transaction.transactionHash} className="transaction-item">
                  <div className="transaction-main">
                    <div className="transaction-info">
                      <div className="transaction-header">
                        <h4>{transaction.challengeTitle}</h4>
                        <div className="transaction-badges">
                          <span 
                            className="status-badge"
                            style={{ backgroundColor: getStatusColor(transaction.status) }}
                          >
                            {transaction.status}
                          </span>
                          <span 
                            className="network-badge"
                            style={{ backgroundColor: getNetworkBadgeColor(transaction.network) }}
                          >
                            {transaction.network}
                          </span>
                        </div>
                      </div>
                      
                      <div className="transaction-amounts">
                        <div className="amount-item">
                          <span className="amount-label">Amount:</span>
                          <span className="amount-value">{transaction.amount.inr}</span>
                        </div>
                        <div className="amount-item">
                          <span className="amount-label">APT:</span>
                          <span className="amount-value">{transaction.amount.apt}</span>
                        </div>
                      </div>

                      <div className="transaction-addresses">
                        <div className="address-item">
                          <span className="address-label">From:</span>
                          <div className="address-value">
                            <code 
                              title={transaction.addresses.sender}
                              onClick={() => copyToClipboard(transaction.addresses.sender)}
                            >
                              {formatAddress(transaction.addresses.sender)}
                            </code>
                            <button 
                              className="copy-btn"
                              onClick={() => copyToClipboard(transaction.addresses.sender)}
                              title="Copy address"
                            >
                              📋
                            </button>
                          </div>
                        </div>
                        <div className="address-item">
                          <span className="address-label">To:</span>
                          <div className="address-value">
                            <code 
                              title={transaction.addresses.recipient}
                              onClick={() => copyToClipboard(transaction.addresses.recipient)}
                            >
                              {formatAddress(transaction.addresses.recipient)}
                            </code>
                            <button 
                              className="copy-btn"
                              onClick={() => copyToClipboard(transaction.addresses.recipient)}
                              title="Copy address"
                            >
                              📋
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="transaction-meta">
                      <div className="transaction-hash">
                        <span className="hash-label">TX Hash:</span>
                        <div className="hash-value">
                          <code 
                            title={transaction.transactionHash}
                            onClick={() => copyToClipboard(transaction.transactionHash)}
                          >
                            {formatAddress(transaction.transactionHash)}
                          </code>
                          <button 
                            className="copy-btn"
                            onClick={() => copyToClipboard(transaction.transactionHash)}
                            title="Copy hash"
                          >
                            📋
                          </button>
                          <button 
                            className="explorer-btn"
                            onClick={() => openTransactionExplorer(transaction.transactionHash, transaction.network)}
                            title="View in explorer"
                          >
                            🔗
                          </button>
                        </div>
                      </div>
                      
                      <div className="transaction-dates">
                        <div className="date-item">
                          <span className="date-label">Date:</span>
                          <span className="date-value">{transaction.date}</span>
                        </div>
                        {transaction.confirmedAt && (
                          <div className="date-item">
                            <span className="date-label">Confirmed:</span>
                            <span className="date-value">{transaction.confirmedAt}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="transaction-history-footer">
          <button className="close-footer-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransactionHistory;
