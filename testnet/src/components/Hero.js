import React from 'react';
import '../styles/Hero.css';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Shield, Zap } from 'lucide-react';

const Hero = () => {
  return (
    <section className="hero">
      <div className="hero-background">
        <div className="hero-gradient"></div>
        <div className="hero-particles"></div>
      </div>
      
      <div className="hero-content">
        <div className="hero-text">
          <div className="hero-badge">
            <Shield size={16} />
            <span>Trusted by 50,000+ Traders</span>
          </div>
          
          <h1>
            Trade like a <span className="gradient-text">pro</span>.<br />
            <span className="gradient-text">Prove</span> your skills.
          </h1>
          
          <p className="hero-description">
            Master trading through our simulation-based challenges. Pass the exam and unlock your funded trading account with up to $1,000,000 capital.
          </p>
          
          <div className="hero-features">
            <div className="feature-item">
              <TrendingUp size={20} />
              <span>No risk, all reward</span>
            </div>
            <div className="feature-item">
              <Zap size={20} />
              <span>Instant funding</span>
            </div>
            <div className="feature-item">
              <Shield size={20} />
              <span>95% success rate</span>
            </div>
          </div>
          
          <div className="hero-cta">
            <Link to="/login" className="btn btn-primary">
              <span>Start Trading Challenge</span>
              <ArrowRight size={18} />
            </Link>
            <button className="btn btn-secondary">
              <span>Watch Demo</span>
            </button>
          </div>
        </div>
        
        <div className="hero-visual">
          <div className="trading-card">
            <div className="card-header">
              <div className="card-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <div className="card-title">Live Trading</div>
            </div>
            <div className="card-content">
              <div className="price-chart">
                <div className="chart-line"></div>
                <div className="chart-points">
                  <span className="point up"></span>
                  <span className="point up"></span>
                  <span className="point down"></span>
                  <span className="point up"></span>
                  <span className="point up"></span>
                </div>
              </div>
              <div className="trade-info">
                <div className="trade-item">
                  <span className="label">Profit</span>
                  <span className="value positive">+$2,450</span>
                </div>
                <div className="trade-item">
                  <span className="label">Win Rate</span>
                  <span className="value">78%</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="floating-elements">
            <div className="float-element float-1">
              <div className="float-icon">📈</div>
              <span>+24.5%</span>
            </div>
            <div className="float-element float-2">
              <div className="float-icon">💰</div>
              <span>$125K</span>
            </div>
            <div className="float-element float-3">
              <div className="float-icon">🎯</div>
              <span>95%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-stats">
        <div className="stat-item">
          <div className="stat-number">50K+</div>
          <div className="stat-label">Active Traders</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">$2M+</div>
          <div className="stat-label">Funded Accounts</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">95%</div>
          <div className="stat-label">Success Rate</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">180+</div>
          <div className="stat-label">Countries</div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
