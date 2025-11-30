import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/ChallengePurchase.css';
import PaymentModal from '../components/PaymentModal';
import ChallengeService from '../lib/challengeService';

const ChallengePurchase = () => {
  const [selectedStep, setSelectedStep] = useState('2 step');
  const [selectedAccountSize, setSelectedAccountSize] = useState('5K');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [weeklyReward, setWeeklyReward] = useState(true);
  const [dailyReward, setDailyReward] = useState(true);
  const navigate = useNavigate();

  // Challenge configurations based on filters
  const challengeConfigs = {
    '5K': {
      '2 step': {
        student: { price: '$33', profitTarget: '$500 (10%)', maxLoss: '10%', maxDailyLoss: '5%', minTradingDays: '3 days', leverage: '1:100' },
        practitioner: { price: '$33', profitTarget: '$250 (5%)', maxLoss: '10%', maxDailyLoss: '5%', minTradingDays: '3 days', leverage: '1:100' },
        master: { price: '$33', profitTarget: '-', maxLoss: '10%', maxDailyLoss: '5%', minTradingDays: '-', leverage: '1:100' }
      },
      '1 step': {
        student: { price: '$59', profitTarget: '$500 (10%)', maxLoss: '6%', maxDailyLoss: '3%', minTradingDays: '3 days', leverage: '1:30' },
        practitioner: { price: '$59', profitTarget: '-', maxLoss: '6%', maxDailyLoss: '3%', minTradingDays: '-', leverage: '1:30' },
        master: { price: '$59', profitTarget: '-', maxLoss: '6%', maxDailyLoss: '3%', minTradingDays: '-', leverage: '1:30' }
      },
      'Zero': {
        student: { price: '$69', profitTarget: '-', maxLoss: '5%', maxDailyLoss: '3%', minTradingDays: '7 days', leverage: '1:50' },
        practitioner: { price: '$69', profitTarget: '-', maxLoss: '5%', maxDailyLoss: '3%', minTradingDays: '7 days', leverage: '1:50' },
        master: { price: '$69', profitTarget: '-', maxLoss: '5%', maxDailyLoss: '3%', minTradingDays: '7 days', leverage: '1:50' }
      },
      'ObsidianPips': {
        student: { price: '$89', profitTarget: '$1000 (20%)', maxLoss: '12%', maxDailyLoss: '6%', minTradingDays: '5 days', leverage: '1:100' },
        practitioner: { price: '$89', profitTarget: '$500 (10%)', maxLoss: '12%', maxDailyLoss: '6%', minTradingDays: '5 days', leverage: '1:100' },
        master: { price: '$89', profitTarget: '-', maxLoss: '12%', maxDailyLoss: '6%', minTradingDays: '-', leverage: '1:100' }
      },
      'ObsidianPips Pro': {
        student: { price: '$129', profitTarget: '$1500 (30%)', maxLoss: '15%', maxDailyLoss: '8%', minTradingDays: '7 days', leverage: '1:100' },
        practitioner: { price: '$129', profitTarget: '$750 (15%)', maxLoss: '15%', maxDailyLoss: '8%', minTradingDays: '7 days', leverage: '1:100' },
        master: { price: '$129', profitTarget: '-', maxLoss: '15%', maxDailyLoss: '8%', minTradingDays: '-', leverage: '1:100' }
      }
    },
    '10K': {
      '2 step': {
        student: { price: '$59', profitTarget: '$1000 (10%)', maxLoss: '10%', maxDailyLoss: '5%', minTradingDays: '3 days', leverage: '1:100' },
        practitioner: { price: '$59', profitTarget: '$500 (5%)', maxLoss: '10%', maxDailyLoss: '5%', minTradingDays: '3 days', leverage: '1:100' },
        master: { price: '$59', profitTarget: '-', maxLoss: '10%', maxDailyLoss: '5%', minTradingDays: '-', leverage: '1:100' }
      },
      '1 step': {
        student: { price: '$99', profitTarget: '$1000 (10%)', maxLoss: '6%', maxDailyLoss: '3%', minTradingDays: '3 days', leverage: '1:30' },
        practitioner: { price: '$99', profitTarget: '-', maxLoss: '6%', maxDailyLoss: '3%', minTradingDays: '-', leverage: '1:30' },
        master: { price: '$99', profitTarget: '-', maxLoss: '6%', maxDailyLoss: '3%', minTradingDays: '-', leverage: '1:30' }
      },
      'Zero': {
        student: { price: '$119', profitTarget: '-', maxLoss: '5%', maxDailyLoss: '3%', minTradingDays: '7 days', leverage: '1:50' },
        practitioner: { price: '$119', profitTarget: '-', maxLoss: '5%', maxDailyLoss: '3%', minTradingDays: '7 days', leverage: '1:50' },
        master: { price: '$119', profitTarget: '-', maxLoss: '5%', maxDailyLoss: '3%', minTradingDays: '7 days', leverage: '1:50' }
      },
      'ObsidianPips': {
        student: { price: '$159', profitTarget: '$2000 (20%)', maxLoss: '12%', maxDailyLoss: '6%', minTradingDays: '5 days', leverage: '1:100' },
        practitioner: { price: '$159', profitTarget: '$1000 (10%)', maxLoss: '12%', maxDailyLoss: '6%', minTradingDays: '5 days', leverage: '1:100' },
        master: { price: '$159', profitTarget: '-', maxLoss: '12%', maxDailyLoss: '6%', minTradingDays: '-', leverage: '1:100' }
      },
      'ObsidianPips Pro': {
        student: { price: '$229', profitTarget: '$3000 (30%)', maxLoss: '15%', maxDailyLoss: '8%', minTradingDays: '7 days', leverage: '1:100' },
        practitioner: { price: '$229', profitTarget: '$1500 (15%)', maxLoss: '15%', maxDailyLoss: '8%', minTradingDays: '7 days', leverage: '1:100' },
        master: { price: '$229', profitTarget: '-', maxLoss: '15%', maxDailyLoss: '8%', minTradingDays: '-', leverage: '1:100' }
      }
    },
    '25K': {
      '2 step': {
        student: { price: '$99', profitTarget: '$2500 (10%)', maxLoss: '10%', maxDailyLoss: '5%', minTradingDays: '3 days', leverage: '1:100' },
        practitioner: { price: '$99', profitTarget: '$1250 (5%)', maxLoss: '10%', maxDailyLoss: '5%', minTradingDays: '3 days', leverage: '1:100' },
        master: { price: '$99', profitTarget: '-', maxLoss: '10%', maxDailyLoss: '5%', minTradingDays: '-', leverage: '1:100' }
      },
      '1 step': {
        student: { price: '$179', profitTarget: '$2500 (10%)', maxLoss: '6%', maxDailyLoss: '3%', minTradingDays: '3 days', leverage: '1:30' },
        practitioner: { price: '$179', profitTarget: '-', maxLoss: '6%', maxDailyLoss: '3%', minTradingDays: '-', leverage: '1:30' },
        master: { price: '$179', profitTarget: '-', maxLoss: '6%', maxDailyLoss: '3%', minTradingDays: '-', leverage: '1:30' }
      },
      'Zero': {
        student: { price: '$229', profitTarget: '-', maxLoss: '5%', maxDailyLoss: '3%', minTradingDays: '7 days', leverage: '1:50' },
        practitioner: { price: '$229', profitTarget: '-', maxLoss: '5%', maxDailyLoss: '3%', minTradingDays: '7 days', leverage: '1:50' },
        master: { price: '$229', profitTarget: '-', maxLoss: '5%', maxDailyLoss: '3%', minTradingDays: '7 days', leverage: '1:50' }
      },
      'ObsidianPips': {
        student: { price: '$299', profitTarget: '$5000 (20%)', maxLoss: '12%', maxDailyLoss: '6%', minTradingDays: '5 days', leverage: '1:100' },
        practitioner: { price: '$299', profitTarget: '$2500 (10%)', maxLoss: '12%', maxDailyLoss: '6%', minTradingDays: '5 days', leverage: '1:100' },
        master: { price: '$299', profitTarget: '-', maxLoss: '12%', maxDailyLoss: '6%', minTradingDays: '-', leverage: '1:100' }
      },
      'ObsidianPips Pro': {
        student: { price: '$449', profitTarget: '$7500 (30%)', maxLoss: '15%', maxDailyLoss: '8%', minTradingDays: '7 days', leverage: '1:100' },
        practitioner: { price: '$449', profitTarget: '$3750 (15%)', maxLoss: '15%', maxDailyLoss: '8%', minTradingDays: '7 days', leverage: '1:100' },
        master: { price: '$449', profitTarget: '-', maxLoss: '15%', maxDailyLoss: '8%', minTradingDays: '-', leverage: '1:100' }
      }
    },
    '50K': {
      '2 step': {
        student: { price: '$159', profitTarget: '$5000 (10%)', maxLoss: '10%', maxDailyLoss: '5%', minTradingDays: '3 days', leverage: '1:100' },
        practitioner: { price: '$159', profitTarget: '$2500 (5%)', maxLoss: '10%', maxDailyLoss: '5%', minTradingDays: '3 days', leverage: '1:100' },
        master: { price: '$159', profitTarget: '-', maxLoss: '10%', maxDailyLoss: '5%', minTradingDays: '-', leverage: '1:100' }
      },
      '1 step': {
        student: { price: '$299', profitTarget: '$5000 (10%)', maxLoss: '6%', maxDailyLoss: '3%', minTradingDays: '3 days', leverage: '1:30' },
        practitioner: { price: '$299', profitTarget: '-', maxLoss: '6%', maxDailyLoss: '3%', minTradingDays: '-', leverage: '1:30' },
        master: { price: '$299', profitTarget: '-', maxLoss: '6%', maxDailyLoss: '3%', minTradingDays: '-', leverage: '1:30' }
      },
      'Zero': {
        student: { price: '$399', profitTarget: '-', maxLoss: '5%', maxDailyLoss: '3%', minTradingDays: '7 days', leverage: '1:50' },
        practitioner: { price: '$399', profitTarget: '-', maxLoss: '5%', maxDailyLoss: '3%', minTradingDays: '7 days', leverage: '1:50' },
        master: { price: '$399', profitTarget: '-', maxLoss: '5%', maxDailyLoss: '3%', minTradingDays: '7 days', leverage: '1:50' }
      },
      'ObsidianPips': {
        student: { price: '$549', profitTarget: '$10000 (20%)', maxLoss: '12%', maxDailyLoss: '6%', minTradingDays: '5 days', leverage: '1:100' },
        practitioner: { price: '$549', profitTarget: '$5000 (10%)', maxLoss: '12%', maxDailyLoss: '6%', minTradingDays: '5 days', leverage: '1:100' },
        master: { price: '$549', profitTarget: '-', maxLoss: '12%', maxDailyLoss: '6%', minTradingDays: '-', leverage: '1:100' }
      },
      'ObsidianPips Pro': {
        student: { price: '$799', profitTarget: '$15000 (30%)', maxLoss: '15%', maxDailyLoss: '8%', minTradingDays: '7 days', leverage: '1:100' },
        practitioner: { price: '$799', profitTarget: '$7500 (15%)', maxLoss: '15%', maxDailyLoss: '8%', minTradingDays: '7 days', leverage: '1:100' },
        master: { price: '$799', profitTarget: '-', maxLoss: '15%', maxDailyLoss: '8%', minTradingDays: '-', leverage: '1:100' }
      }
    },
    '100K': {
      '2 step': {
        student: { price: '$299', profitTarget: '$10000 (10%)', maxLoss: '10%', maxDailyLoss: '5%', minTradingDays: '3 days', leverage: '1:100' },
        practitioner: { price: '$299', profitTarget: '$5000 (5%)', maxLoss: '10%', maxDailyLoss: '5%', minTradingDays: '3 days', leverage: '1:100' },
        master: { price: '$299', profitTarget: '-', maxLoss: '10%', maxDailyLoss: '5%', minTradingDays: '-', leverage: '1:100' }
      },
      '1 step': {
        student: { price: '$549', profitTarget: '$10000 (10%)', maxLoss: '6%', maxDailyLoss: '3%', minTradingDays: '3 days', leverage: '1:30' },
        practitioner: { price: '$549', profitTarget: '-', maxLoss: '6%', maxDailyLoss: '3%', minTradingDays: '-', leverage: '1:30' },
        master: { price: '$549', profitTarget: '-', maxLoss: '6%', maxDailyLoss: '3%', minTradingDays: '-', leverage: '1:30' }
      },
      'Zero': {
        student: { price: '$699', profitTarget: '-', maxLoss: '5%', maxDailyLoss: '3%', minTradingDays: '7 days', leverage: '1:50' },
        practitioner: { price: '$699', profitTarget: '-', maxLoss: '5%', maxDailyLoss: '3%', minTradingDays: '7 days', leverage: '1:50' },
        master: { price: '$699', profitTarget: '-', maxLoss: '5%', maxDailyLoss: '3%', minTradingDays: '7 days', leverage: '1:50' }
      },
      'ObsidianPips': {
        student: { price: '$999', profitTarget: '$20000 (20%)', maxLoss: '12%', maxDailyLoss: '6%', minTradingDays: '5 days', leverage: '1:100' },
        practitioner: { price: '$999', profitTarget: '$10000 (10%)', maxLoss: '12%', maxDailyLoss: '6%', minTradingDays: '5 days', leverage: '1:100' },
        master: { price: '$999', profitTarget: '-', maxLoss: '12%', maxDailyLoss: '6%', minTradingDays: '-', leverage: '1:100' }
      },
      'ObsidianPips Pro': {
        student: { price: '$1499', profitTarget: '$30000 (30%)', maxLoss: '15%', maxDailyLoss: '8%', minTradingDays: '7 days', leverage: '1:100' },
        practitioner: { price: '$1499', profitTarget: '$15000 (15%)', maxLoss: '15%', maxDailyLoss: '8%', minTradingDays: '7 days', leverage: '1:100' },
        master: { price: '$1499', profitTarget: '-', maxLoss: '15%', maxDailyLoss: '8%', minTradingDays: '-', leverage: '1:100' }
      }
    }
  };

  const challenges = [
    { id: 'student', title: 'Student' },
    { id: 'practitioner', title: 'Practitioner' },
    { id: 'master', title: 'Master' }
  ];

  const stepOptions = ['Zero', '1 step', '2 step', 'ObsidianPips', 'ObsidianPips Pro'];
  const accountSizeOptions = ['5K', '10K', '25K', '50K', '100K'];

  const currentConfig = challengeConfigs[selectedAccountSize][selectedStep];

  // Get column numbers based on step type
  const getColumnNumbers = () => {
    switch(selectedStep) {
      case 'Zero':
        return ['', '', '1']; // Only Master Stage
      case '1 step':
        return ['1', '', '2']; // Student (1) -> Master (2)
      case '2 step':
        return ['1', '2', '3']; // Student (1) -> Practitioner (2) -> Master (3)
      default:
        return ['1', '2', '3']; // Default for other steps
    }
  };

  const columnNumbers = getColumnNumbers();

  const getPriceInAPT = () => {
    const priceUSD = parseFloat(currentConfig.student.price.replace('$', '').replace(',', ''));
    // Convert USD to INR (assuming 1 USD = 83 INR for now)
    const priceINR = priceUSD * 83;
    return (priceINR / 10).toFixed(2); // Assuming 1 APT = 10 INR
  };

  const handlePurchase = () => {
    if (acceptTerms) {
      setShowPaymentModal(true);
    }
  };

  const handlePaymentSuccess = (paymentResult) => {
    console.log('Payment successful:', paymentResult);
    
    const challengeService = new ChallengeService();
    const challengeToSave = {
      id: `challenge-${Date.now()}`,
      step: selectedStep,
      accountSize: selectedAccountSize,
      price: currentConfig.student.price,
      profitTarget: currentConfig.student.profitTarget,
      maxLoss: currentConfig.student.maxLoss,
      maxDailyLoss: currentConfig.student.maxDailyLoss,
      minTradingDays: currentConfig.student.minTradingDays,
      leverage: currentConfig.student.leverage,
      purchaseDate: new Date().toISOString(),
      transactionHash: paymentResult.transactionHash,
      network: paymentResult.network,
      amountPaid: getPriceInAPT(),
      status: 'active'
    };
    
    const savedChallenge = challengeService.saveChallenge(challengeToSave);
    
    if (savedChallenge) {
      navigate('/app/accounts', { 
        state: { 
          paymentSuccess: true,
          newChallenge: savedChallenge,
          transactionHash: paymentResult.transactionHash
        } 
      });
    }
  };

  const handlePaymentFailure = (error) => {
    console.error('Payment failed:', error);
  };

  const closePaymentModal = () => {
    setShowPaymentModal(false);
  };

  return (
    <div className="challenge-purchase-page">
      <div className="challenge-purchase-container">
        <div className="challenge-purchase-header">
          <h1>Buckle Up, Your Journey Starts Here!</h1>
          <p>Choose your challenge package and start your trading journey with our comprehensive evaluation programs designed to test and enhance your trading skills.</p>
        </div>
        
        {/* Filter Buttons */}
        <div className="filter-section">
          <div className="filter-row">
            {stepOptions.map((step) => (
              <button
                key={step}
                className={`filter-btn ${selectedStep === step ? 'active' : ''}`}
                onClick={() => setSelectedStep(step)}
              >
                {step}
              </button>
            ))}
          </div>
          <div className="filter-row">
            {accountSizeOptions.map((size) => (
              <button
                key={size}
                className={`filter-btn ${selectedAccountSize === size ? 'active' : ''}`}
                onClick={() => setSelectedAccountSize(size)}
              >
                ${size}
              </button>
            ))}
          </div>
        </div>

        {/* Challenge Stages Side by Side */}
        <div className="challenge-stages-container">
          {/* Evaluation Stage */}
          <div className="challenge-stage evaluation-stage">
            <h2>Evaluation Stage</h2>
            <p>(Student & Practitioner)</p>
            <div className="reward-cycles">
              <h3>Reward Cycles</h3>
              <div className="reward-options">
                <label className="reward-option">
                  <input
                    type="checkbox"
                    checked={weeklyReward}
                    onChange={(e) => setWeeklyReward(e.target.checked)}
                  />
                  <span>Weekly 80%</span>
                </label>
                <label className="reward-option">
                  <input
                    type="checkbox"
                    checked={dailyReward}
                    onChange={(e) => setDailyReward(e.target.checked)}
                  />
                  <span>Daily 80% Beta</span>
                </label>
              </div>
            </div>
          </div>

          {/* Master Stage */}
          <div className="challenge-stage master-stage">
            <h2>Master Stage</h2>
            <p>(Master)</p>
          </div>
        </div>

        {/* Challenge Table */}
        <div className="challenge-table">
          <div className="table-header">
            <div></div>
            {challenges.map((challenge, index) => (
              <div key={challenge.id} className="column-header">
                <span className="column-number">{columnNumbers[index]}</span>
                <h3>{challenge.title}</h3>
              </div>
            ))}
          </div>
          
          <div className="table-row">
            <div className="row-label">Profit Target</div>
            {challenges.map((challenge) => (
              <div key={challenge.id} className="table-cell">
                {currentConfig[challenge.id].profitTarget}
              </div>
            ))}
          </div>
          
          <div className="table-row">
            <div className="row-label">Maximum Loss</div>
            {challenges.map((challenge) => (
              <div key={challenge.id} className="table-cell">
                {currentConfig[challenge.id].maxLoss}
              </div>
            ))}
          </div>
          
          <div className="table-row">
            <div className="row-label">Maximum Daily Loss</div>
            {challenges.map((challenge) => (
              <div key={challenge.id} className="table-cell">
                {currentConfig[challenge.id].maxDailyLoss}
              </div>
            ))}
          </div>
          
          <div className="table-row">
            <div className="row-label">Minimum Trading Days</div>
            {challenges.map((challenge) => (
              <div key={challenge.id} className="table-cell">
                {currentConfig[challenge.id].minTradingDays}
              </div>
            ))}
          </div>
          
          <div className="table-row">
            <div className="row-label">Leverage</div>
            {challenges.map((challenge) => (
              <div key={challenge.id} className="table-cell">
                {currentConfig[challenge.id].leverage}
              </div>
            ))}
          </div>
        </div>

        {/* Purchase Section */}
        <div className="purchase-section">
          <div className="account-info">
            <span className="account-size">Account size: {selectedAccountSize.toLowerCase()}</span>
            <span className="price">Price: {currentConfig.student.price}</span>
          </div>
          
          <div className="terms-checkbox">
            <input 
              type="checkbox" 
              id="acceptTerms" 
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
            />
            <label htmlFor="acceptTerms">
              I agree to the <a href="/terms" target="_blank" rel="noopener noreferrer">Terms & Conditions</a> and 
              <a href="/privacy" target="_blank" rel="noopener noreferrer"> Privacy Policy</a>
            </label>
          </div>

          <button 
            className="purchase-btn"
            disabled={!acceptTerms}
            onClick={handlePurchase}
          >
            Buy Challenge
          </button>

          <PaymentModal
            isOpen={showPaymentModal}
            onClose={closePaymentModal}
            challengeData={{
              title: `${selectedStep} - ${selectedAccountSize}`,
              price: `₹${Math.round(parseFloat(currentConfig.student.price.replace('$', '')) * 83)}`,
              priceUSD: currentConfig.student.price,
              ...currentConfig.student,
              step: selectedStep,
              accountSize: selectedAccountSize
            }}
            onSuccess={handlePaymentSuccess}
            onFailure={handlePaymentFailure}
          />
        </div>
      </div>
    </div>
  );
};

export default ChallengePurchase;