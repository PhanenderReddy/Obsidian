import React, { useState } from 'react';
import '../styles/ExamResults.css';
import { CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const ExamResults = ({ examData }) => {
  const [results] = useState({
    passed: true,
    phase: 'Phase 1',
    profitTarget: 10,
    currentProfit: 12.5,
    maxDailyLoss: -5000,
    currentLoss: -2300,
    tradesExecuted: 23,
    winRate: 78,
    averageWin: 450,
    averageLoss: -320,
    timeSpent: '45 minutes'
  });

  const isPassed = results.passed;

  return (
    <div className="results-container">
      <div className="results-header">
        {isPassed ? (
          <div className="success-badge">
            <CheckCircle size={48} />
            <h1>Congratulations! 🎉</h1>
            <p>You've successfully passed {results.phase}!</p>
          </div>
        ) : (
          <div className="failure-badge">
            <AlertCircle size={48} />
            <h1>Keep Trying</h1>
            <p>You didn't meet all requirements this time</p>
          </div>
        )}
      </div>

      <div className="results-grid">
        <div className={`result-card ${isPassed ? 'passed' : 'failed'}`}>
          <h3>Profit Target</h3>
          <div className="result-value">
            <span className={`percentage ${results.currentProfit >= results.profitTarget ? 'met' : 'unmet'}`}>
              {results.currentProfit}%
            </span>
            <span className="target">/ {results.profitTarget}%</span>
          </div>
          <div className="result-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${Math.min((results.currentProfit / results.profitTarget) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className={`result-card ${results.currentLoss >= results.maxDailyLoss ? 'passed' : 'failed'}`}>
          <h3>Daily Loss Limit</h3>
          <div className="result-value">
            <span className={`amount ${results.currentLoss >= results.maxDailyLoss ? 'met' : 'exceeded'}`}>
              ${Math.abs(results.currentLoss)}
            </span>
            <span className="target">/ ${Math.abs(results.maxDailyLoss)}</span>
          </div>
          <div className="result-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${Math.min((Math.abs(results.currentLoss) / Math.abs(results.maxDailyLoss)) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="result-card stats">
          <h3>Trading Statistics</h3>
          <div className="stat-row">
            <span>Trades Executed</span>
            <strong>{results.tradesExecuted}</strong>
          </div>
          <div className="stat-row">
            <span>Win Rate</span>
            <strong className="win-rate">{results.winRate}%</strong>
          </div>
          <div className="stat-row">
            <span>Avg Win</span>
            <strong className="positive">${results.averageWin}</strong>
          </div>
          <div className="stat-row">
            <span>Avg Loss</span>
            <strong className="negative">${results.averageLoss}</strong>
          </div>
          <div className="stat-row">
            <span>Time Spent</span>
            <strong>{results.timeSpent}</strong>
          </div>
        </div>
      </div>

      {isPassed && (
        <div className="next-steps">
          <h2>What's Next?</h2>
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <h3>Proceed to Next Phase</h3>
              <p>Continue your journey with a more challenging phase</p>
              <Link to="/exam" className="step-link">Take Next Exam <ArrowRight size={16} /></Link>
            </div>
            <div className="step-card">
              <div className="step-number">2</div>
              <h3>View Performance Report</h3>
              <p>Get detailed analytics on your trading performance</p>
              <Link to="/dashboard" className="step-link">View Report <ArrowRight size={16} /></Link>
            </div>
            <div className="step-card">
              <div className="step-number">3</div>
              <h3>Get Funded</h3>
              <p>Pass all phases to unlock your funded account</p>
              <Link to="#" className="step-link">Learn More <ArrowRight size={16} /></Link>
            </div>
          </div>
        </div>
      )}

      <div className="results-footer">
        <Link to="/dashboard" className="btn-secondary">Back to Dashboard</Link>
        {isPassed && <Link to="/exam" className="btn-primary">Take Next Challenge</Link>}
      </div>
    </div>
  );
};

export default ExamResults;
