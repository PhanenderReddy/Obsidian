import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import '../styles/PaymentModal.css';
import AptosPaymentService from '../lib/aptosPayment';
import PaymentHistoryService from '../lib/paymentHistoryService';

const PaymentModal = ({ isOpen, onClose, challengeData, onSuccess, onFailure }) => {
  const [paymentService] = useState(() => new AptosPaymentService());
  const [paymentHistoryService] = useState(() => new PaymentHistoryService());
  const [isProcessing, setIsProcessing] = useState(false);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [balance, setBalance] = useState(0);
  const [network, setNetwork] = useState('testnet');
  const [transactionHash, setTransactionHash] = useState('');
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState('connect'); // connect, confirm, processing, success, failed
  const [manualBalance, setManualBalance] = useState('');
  const [useManualBalance, setUseManualBalance] = useState(false);
  const [lastRefreshTime, setLastRefreshTime] = useState(0);

  useEffect(() => {
    if (isOpen) {
      checkWalletConnection();
    }
  }, [isOpen]);

  const refreshBalance = async () => {
    // Prevent rapid API calls (rate limiting)
    const now = Date.now();
    if (now - lastRefreshTime < 3000) { // 3 second cooldown
      setError('Please wait a moment before refreshing again.');
      return;
    }
    
    setLastRefreshTime(now);
    
    try {
      setError('');
      const walletBalance = await paymentService.getBalance();
      setBalance(walletBalance);
      console.log('Balance refreshed:', walletBalance);
      
      if (walletBalance === 0) {
        setError('Balance showing as 0. This could be due to API rate limiting. Try manual entry or check your wallet directly.');
      }
    } catch (error) {
      console.error('Error refreshing balance:', error);
      // Handle rate limiting and API errors gracefully
      if (error.message.includes('429') || error.message.includes('Too Many Requests')) {
        setError('API rate limit exceeded. Please wait 10 seconds before trying again, or use manual balance entry.');
      } else if (error.message.includes('JSON') || error.message.includes('SyntaxError')) {
        setError('API temporarily unavailable. Using manual balance entry is recommended.');
      } else {
        setError('Failed to refresh balance. Please try manual entry or wait a moment.');
      }
    }
  };

  const checkWalletConnection = async () => {
    try {
      const connected = await paymentService.isWalletConnected();
      setWalletConnected(connected);
      
      if (connected) {
        const address = await paymentService.getWalletAddress();
        setWalletAddress(address);
        // Don't auto-refresh balance to avoid API rate limiting
        // User can manually refresh when needed
        setCurrentStep('confirm');
      }
    } catch (error) {
      console.error('Error checking wallet:', error);
    }
  };

  const connectWallet = async () => {
    try {
      setIsProcessing(true);
      setError('');
      
      const account = await paymentService.connectWallet();
      setWalletAddress(account.address);
      setWalletConnected(true);
      
      // Don't auto-refresh balance to avoid API rate limiting
      // User will need to manually refresh or enter balance
      setError('API rate limiting detected. Please use manual balance entry for best experience.');
      setCurrentStep('confirm');
    } catch (error) {
      setError(error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const switchNetwork = (selectedNetwork) => {
    setNetwork(selectedNetwork);
    paymentService.switchNetwork(selectedNetwork === 'mainnet' ? 'MAINNET' : 'TESTNET');
  };

  const processPayment = async () => {
    try {
      setIsProcessing(true);
      setError('');
      setCurrentStep('processing');

      const result = await paymentService.processPayment(challengeData, walletAddress);
      
      setTransactionHash(result.transactionHash);
      
      // Save payment transaction to history
      try {
        const paymentData = {
          challengeId: challengeData.id,
          challengeTitle: challengeData.title,
          amountINR: parseInt(challengeData.price.replace('₹', '').replace(',', '')),
          amountAPT: parseFloat(result.amount),
          amountInOctas: result.amountInOctas,
          transactionHash: result.transactionHash,
          senderAddress: walletAddress,
          recipientAddress: '0xmerchant_address_here', // This would be the actual merchant address
          network: network,
          status: 'completed',
          paymentMethod: 'aptos'
        };

        await paymentHistoryService.savePaymentTransaction(paymentData);
        console.log('Payment transaction saved to history');
      } catch (saveError) {
        console.error('Failed to save payment transaction:', saveError);
        // Don't fail the payment if history saving fails
      }
      
      setCurrentStep('success');
      onSuccess(result);
      
      // Auto close after success
      setTimeout(() => {
        onClose();
      }, 3000);
      
    } catch (error) {
      setError(error.message);
      setCurrentStep('failed');
      onFailure(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const getPriceInAPT = () => {
    // Use the USD price from challengeData if available, otherwise parse INR price
    let priceINR;
    if (challengeData.priceUSD) {
      const priceUSD = parseFloat(challengeData.priceUSD.replace('$', '').replace(',', ''));
      priceINR = priceUSD * 83; // Convert USD to INR
    } else {
      // Parse INR price (remove ₹ symbol and commas)
      priceINR = parseFloat(challengeData.price.replace('₹', '').replace(',', ''));
    }
    
    // Ensure we have a valid number
    if (isNaN(priceINR) || priceINR <= 0) {
      return '0.00';
    }
    
    // Conservative APT conversion rate (1 APT = 500 INR)
    const aptAmount = priceINR / 50000;
    return aptAmount.toFixed(2);
  };

  const viewTransaction = () => {
    const explorerUrl = network === 'mainnet' 
      ? `https://explorer.aptoslabs.com/txn/${transactionHash}`
      : `https://explorer.aptoslabs.com/txn/${transactionHash}?network=testnet`;
    window.open(explorerUrl, '_blank');
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="payment-modal-overlay">
      <div className="payment-modal">
        <div className="payment-modal-header">
          <h2>Complete Payment with Aptos</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <div className="payment-modal-content">
          {/* Challenge Summary */}
          <div className="payment-summary">
            <h3>Challenge Summary</h3>
            <div className="summary-item">
              <span>Challenge:</span>
              <span>{challengeData.title}</span>
            </div>
            <div className="summary-item">
              <span>Price (INR):</span>
              <span>{challengeData.price}</span>
            </div>
            <div className="summary-item">
              <span>Price (APT):</span>
              <span>{getPriceInAPT()} APT</span>
            </div>
          </div>

          {/* Network Selection */}
          <div className="network-selection">
            <h4>Select Network:</h4>
            <div className="network-options">
              <label className="network-option">
                <input
                  type="radio"
                  name="network"
                  value="testnet"
                  checked={network === 'testnet'}
                  onChange={(e) => switchNetwork(e.target.value)}
                />
                <span className="network-label">
                  <span className="network-name">Testnet</span>
                  <span className="network-desc">For testing (free APT from faucet)</span>
                </span>
              </label>
              <label className="network-option">
                <input
                  type="radio"
                  name="network"
                  value="mainnet"
                  checked={network === 'mainnet'}
                  onChange={(e) => switchNetwork(e.target.value)}
                />
                <span className="network-label">
                  <span className="network-name">Mainnet</span>
                  <span className="network-desc">Real APT tokens</span>
                </span>
              </label>
            </div>
          </div>

          {/* Step Content */}
          {currentStep === 'connect' && (
            <div className="payment-step">
              <h3>Connect Your Wallet</h3>
              <p>Please connect your Aptos wallet (Petra, Martian, etc.) to proceed with payment.</p>
              {network === 'testnet' && (
                <div className="testnet-info">
                  <p>💡 Using Testnet? Get free APT from the <a href="https://aptos.dev/faucet" target="_blank" rel="noopener noreferrer">Aptos Faucet</a></p>
                </div>
              )}
              <button 
                className="wallet-connect-btn"
                onClick={connectWallet}
                disabled={isProcessing}
              >
                {isProcessing ? 'Connecting...' : 'Connect Wallet'}
              </button>
            </div>
          )}

          {currentStep === 'confirm' && (
            <div className="payment-step">
              <h3>Payment Confirmation</h3>
              <div className="wallet-info">
                <div className="info-item">
                  <span>Wallet Address:</span>
                  <span className="address">{walletAddress?.slice(0, 6)}...{walletAddress?.slice(-4)}</span>
                </div>
                <div className="info-item">
                  <span>Balance:</span>
                  <div className="balance-info">
                    {useManualBalance ? (
                      <input
                        type="number"
                        className="manual-balance-input"
                        placeholder="Enter APT amount"
                        value={manualBalance}
                        onChange={(e) => {
                          setManualBalance(e.target.value);
                          setBalance(parseFloat(e.target.value) || 0);
                        }}
                        onBlur={() => {
                          const balanceVal = parseFloat(manualBalance) || 0;
                          setBalance(balanceVal);
                          setError('');
                        }}
                      />
                    ) : (
                      <>
                        <span>{balance} APT</span>
                        <button className="refresh-btn" onClick={refreshBalance} title="Refresh balance">
                          🔄
                        </button>
                      </>
                    )}
                  </div>
                </div>
                {!useManualBalance && (
                  <div className="manual-balance-toggle">
                    <button 
                      className="manual-balance-btn"
                      onClick={() => {
                        setUseManualBalance(true);
                        setError('');
                      }}
                    >
                      Enter balance manually
                    </button>
                  </div>
                )}
                {useManualBalance && (
                  <div className="manual-balance-toggle">
                    <button 
                      className="manual-balance-btn"
                      onClick={() => {
                        setUseManualBalance(false);
                        refreshBalance();
                      }}
                    >
                      Use auto-detect balance
                    </button>
                  </div>
                )}
                <div className="info-item">
                  <span>Required:</span>
                  <span>{getPriceInAPT()} APT</span>
                </div>
              </div>
              
              {balance < parseFloat(getPriceInAPT()) && (
                <div className="insufficient-balance">
                  <p>⚠️ Insufficient balance. Please add more APT to your wallet.</p>
                  {network === 'testnet' && (
                    <p>Get free test APT from <a href="https://aptos.dev/faucet" target="_blank" rel="noopener noreferrer">Aptos Faucet</a></p>
                  )}
                </div>
              )}
              
              <button 
                className="payment-confirm-btn"
                onClick={processPayment}
                disabled={isProcessing || balance < parseFloat(getPriceInAPT())}
              >
                {isProcessing ? 'Processing...' : `Pay ${getPriceInAPT()} APT`}
              </button>
            </div>
          )}

          {currentStep === 'processing' && (
            <div className="payment-step processing">
              <div className="processing-spinner"></div>
              <h3>Processing Payment...</h3>
              <p>Please wait while we process your transaction on the Aptos {network}.</p>
            </div>
          )}

          {currentStep === 'success' && (
            <div className="payment-step success">
              <div className="success-icon">✅</div>
              <h3>Payment Successful!</h3>
              <p>Your challenge purchase has been completed successfully.</p>
              <div className="transaction-info">
                <p>Transaction Hash:</p>
                <code className="tx-hash">{transactionHash}</code>
                <button className="view-tx-btn" onClick={viewTransaction}>
                  View on Explorer
                </button>
              </div>
            </div>
          )}

          {currentStep === 'failed' && (
            <div className="payment-step failed">
              <div className="failed-icon">❌</div>
              <h3>Payment Failed</h3>
              <p>{error}</p>
              <button className="retry-btn" onClick={() => setCurrentStep('confirm')}>
                Try Again
              </button>
            </div>
          )}

          {error && currentStep !== 'failed' && (
            <div className="error-message">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default PaymentModal;
