import React from 'react';
import '../styles/HowItWorks.css';
import { ArrowRight, Target, TrendingUp, Award, DollarSign } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      number: 1,
      title: 'Choose Your Challenge',
      description: 'Select from multiple trading challenges based on your skill level and experience.',
      icon: Target,
      color: '#4ade80'
    },
    {
      number: 2,
      title: 'Take the Exam',
      description: 'Trade on our simulator and meet the profit targets and risk limits.',
      icon: TrendingUp,
      color: '#22c55e'
    },
    {
      number: 3,
      title: 'Pass the Test',
      description: 'Successfully complete all phases to prove your trading skills.',
      icon: Award,
      color: '#16a34a'
    },
    {
      number: 4,
      title: 'Get Funded',
      description: 'Receive your funded account and start trading with real capital.',
      icon: DollarSign,
      color: '#15803d'
    }
  ];

  return (
    <section id="how-it-works" className="how-it-works">
      <div className="how-background">
        <div className="gradient-overlay"></div>
      </div>
      
      <div className="how-container">
        <div className="how-header">
          <h2>How It <span className="gradient-text">Works</span></h2>
          <p className="how-subtitle">Your path to becoming a funded trader in 4 simple steps</p>
        </div>

        <div className="steps-container">
          <div className="steps-timeline">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={idx} className="step">
                  <div className="step-visual">
                    <div className="step-number-wrapper" style={{ '--step-color': step.color }}>
                      <div className="step-number">{step.number}</div>
                      <div className="step-icon">
                        <Icon size={24} />
                      </div>
                    </div>
                    {idx < steps.length - 1 && <div className="step-connector"></div>}
                  </div>
                  
                  <div className="step-content">
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="how-cta">
          <div className="cta-content">
            <h3>Ready to Get Started?</h3>
            <p>Join thousands of traders who have already received funding</p>
            <button className="cta-btn">
              <span>Start Your Journey</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
