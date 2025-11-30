import React, { useState, useEffect } from 'react';
import '../styles/ExamSimulator.css';
import { AlertCircle, CheckCircle, TrendingUp, Clock } from 'lucide-react';

const ExamSimulator = () => {
  const [examPhase, setExamPhase] = useState(1);
  const [isExamActive, setIsExamActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3600); // 1 hour
  const [balance, setBalance] = useState(100000);
  const [trades, setTrades] = useState([]);
  const [dailyLoss, setDailyLoss] = useState(0);

  useEffect(() => {
    let interval;
    if (isExamActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0 && isExamActive) {
      setIsExamActive(false);
    }
    return () => clearInterval(interval);
  }, [isExamActive, timeLeft]);

  const phases = [
    { id: 1, name: 'Phase 1', target: 10, loss: -5000, price: 99 },
    { id: 2, name: 'Phase 2', target: 5, loss: -3000, price: 199 },
    { id: 3, name: 'Phase 3 - Funded', target: 2, loss: -1000, price: 0 }
  ];

  const handleStartExam = () => {
    setIsExamActive(true);
    setBalance(100000);
    setTrades([]);
    setDailyLoss(0);
    setTimeLeft(3600);
  };

  const handleExecuteTrade = (direction) => {
    if (!isExamActive) return;
    
    const profitLoss = direction === 'buy' ? Math.random() * 2000 - 500 : Math.random() * 2000 - 500;
    const newBalance = balance + profitLoss;
    const newTrade = {
      id: trades.length + 1,
      direction,
      profitLoss,
      timestamp: new Date().toLocaleTimeString()
    };

    setBalance(newBalance);
    setTrades([...trades, newTrade]);
    setDailyLoss(dailyLoss + profitLoss);
  };

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentPhase = phases[examPhase - 1];
  const profitTarget = currentPhase.target / 100 * 100000;
  const currentProfit = balance - 100000;
  const passedExam = currentProfit >= profitTarget && dailyLoss <= currentPhase.loss;

  return (
    <div className="exam-simulator">
      <div className="simulator-container">
        <div className="phases-selector">
          <h2>Select Your Challenge</h2>
          <div className="phases-grid">
            {phases.map((phase) => (
              <div
                key={phase.id}
                className={`phase-card ${examPhase === phase.id ? 'active' : ''}`}
                onClick={() => !isExamActive && setExamPhase(phase.id)}
              >
                <div className="phase-name">{phase.name}</div>
                <div className="phase-requirement">
                  {phase.id === 3 ? 'Funded Account' : `${phase.target}% Profit Target`}
                </div>
                <div className="phase-loss">{phase.loss} Max Daily Loss</div>
                {phase.price > 0 && <div className="phase-price">${phase.price}</div>}
              </div>
            ))}
          </div>
        </div>

        {isExamActive && (
          <div className="exam-active">
            <div className="exam-header">
              <div className="exam-info">
                <h3>Exam in Progress - {currentPhase.name}</h3>
                <div className="exam-stats">
                  <div className="stat">
                    <Clock size={16} />
                    <span>{formatTime(timeLeft)}</span>
                  </div>
                  <div className="stat">
                    <span>Balance: ${balance.toLocaleString()}</span>
                  </div>
                  <div className="stat">
                    <TrendingUp size={16} />
                    <span className={currentProfit >= 0 ? 'positive' : 'negative'}>
                      {currentProfit >= 0 ? '+' : ''}{currentProfit.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
              <button className="end-exam-btn" onClick={() => setIsExamActive(false)}>
                End Exam
              </button>
            </div>

            <div className="exam-content">
              <div className="trading-area">
                <div className="requirements">
                  <h4>Exam Requirements</h4>
                  <div className={`requirement ${currentProfit >= profitTarget ? 'met' : ''}`}>
                    <div className="requirement-check">
                      {currentProfit >= profitTarget ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                    </div>
                    <div>
                      <div className="requirement-title">Profit Target</div>
                      <div className="requirement-progress">${currentProfit} / ${profitTarget}</div>
                    </div>
                  </div>
                  <div className={`requirement ${dailyLoss >= currentPhase.loss ? 'met' : ''}`}>
                    <div className="requirement-check">
                      {dailyLoss >= currentPhase.loss ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                    </div>
                    <div>
                      <div className="requirement-title">Daily Loss Limit</div>
                      <div className="requirement-progress">${dailyLoss} / ${currentPhase.loss}</div>
                    </div>
                  </div>
                </div>

                <div className="trading-controls">
                  <button 
                    className="trade-btn buy-btn"
                    onClick={() => handleExecuteTrade('buy')}
                  >
                    BUY
                  </button>
                  <button 
                    className="trade-btn sell-btn"
                    onClick={() => handleExecuteTrade('sell')}
                  >
                    SELL
                  </button>
                </div>
              </div>

              <div className="trades-history">
                <h4>Recent Trades</h4>
                <div className="trades-list">
                  {trades.slice().reverse().map((trade) => (
                    <div key={trade.id} className={`trade-item ${trade.profitLoss >= 0 ? 'win' : 'loss'}`}>
                      <div className="trade-direction">{trade.direction.toUpperCase()}</div>
                      <div className="trade-amount">
                        {trade.profitLoss >= 0 ? '+' : ''}{trade.profitLoss.toFixed(2)}
                      </div>
                      <div className="trade-time">{trade.timestamp}</div>
                    </div>
                  ))}
                  {trades.length === 0 && <div className="no-trades">No trades yet</div>}
                </div>
              </div>
            </div>

            {passedExam && (
              <div className="exam-passed">
                <CheckCircle size={32} />
                <h3>Congratulations! 🎉</h3>
                <p>You've successfully passed {currentPhase.name}!</p>
                <button onClick={() => setIsExamActive(false)}>Continue</button>
              </div>
            )}
          </div>
        )}

        {!isExamActive && (
          <div className="exam-ready">
            <div className="ready-content">
              <h3>{currentPhase.name}</h3>
              <div className="requirement-details">
                <p><strong>Profit Target:</strong> {currentPhase.target}%</p>
                <p><strong>Max Daily Loss:</strong> ${Math.abs(currentPhase.loss)}</p>
                <p><strong>Account Size:</strong> $100,000</p>
                <p><strong>Time Limit:</strong> 1 Hour</p>
              </div>
              <button className="start-exam-btn" onClick={handleStartExam}>
                Start Exam
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExamSimulator;
