import React from 'react';
import '../styles/Features.css';
import { BarChart3, Target, Zap, Shield, TrendingUp, Users, ArrowRight } from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: BarChart3,
      title: 'Real Market Simulation',
      description: 'Trade with realistic market conditions and actual pricing data.',
      highlight: 'Live Data Feed'
    },
    {
      icon: Target,
      title: 'Clear Objectives',
      description: 'Well-defined profit targets and risk limits for each phase.',
      highlight: 'Measurable Goals'
    },
    {
      icon: Zap,
      title: 'Multiple Phases',
      description: 'Progress through increasing difficulty levels to earn funding.',
      highlight: 'Progressive Learning'
    },
    {
      icon: Shield,
      title: 'Risk Management',
      description: 'Learn and apply proper risk management techniques while trading.',
      highlight: 'Capital Protection'
    },
    {
      icon: TrendingUp,
      title: 'Performance Tracking',
      description: 'Detailed analytics on your trading performance and metrics.',
      highlight: 'Advanced Analytics'
    },
    {
      icon: Users,
      title: 'Community Trading',
      description: 'Connect with other traders and share trading strategies.',
      highlight: 'Social Learning'
    }
  ];

  return (
    <section id="features" className="features">
      <div className="features-background">
        <div className="gradient-overlay"></div>
      </div>
      
      <div className="features-container">
        <div className="features-header">
          <h2>Why Choose <span className="gradient-text">Obsidian</span>?</h2>
          <p className="features-subtitle">Everything you need to become a professional trader</p>
        </div>

        <div className="features-grid">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div key={idx} className="feature-card">
                <div className="feature-icon-wrapper">
                  <div className="feature-icon">
                    <Icon size={28} />
                  </div>
                  <div className="icon-glow"></div>
                </div>
                
                <div className="feature-content">
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                  <div className="feature-highlight">
                    <span>{feature.highlight}</span>
                    <ArrowRight size={16} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="features-cta">
          <div className="cta-content">
            <h3>Ready to Start Your Trading Journey?</h3>
            <p>Join thousands of successful traders who started with our challenges</p>
            <button className="cta-btn">
              <span>Get Started Now</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;
