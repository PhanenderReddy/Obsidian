import React from 'react';
import '../styles/Stats.css';
import { Users, DollarSign, TrendingUp, Globe, ArrowUp } from 'lucide-react';

const Stats = () => {
  const stats = [
    { 
      number: '50K+', 
      label: 'Active Traders',
      icon: Users,
      growth: '+25%',
      description: 'Traders worldwide'
    },
    { 
      number: '$2M+', 
      label: 'Funded Capital',
      icon: DollarSign,
      growth: '+40%',
      description: 'Total funding provided'
    },
    { 
      number: '95%', 
      label: 'Success Rate',
      icon: TrendingUp,
      growth: '+5%',
      description: 'Trader success rate'
    },
    { 
      number: '180+', 
      label: 'Countries',
      icon: Globe,
      growth: '+15%',
      description: 'Global presence'
    }
  ];

  return (
    <section className="stats">
      <div className="stats-background">
        <div className="gradient-overlay"></div>
        <div className="particles"></div>
      </div>
      
      <div className="stats-container">
        <div className="stats-header">
          <h2>By The <span className="gradient-text">Numbers</span></h2>
          <p className="stats-subtitle">See our impact on the global trading community</p>
        </div>

        <div className="stats-grid">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="stat-box">
                <div className="stat-icon-wrapper">
                  <div className="stat-icon">
                    <Icon size={28} />
                  </div>
                  <div className="icon-glow"></div>
                </div>
                
                <div className="stat-content">
                  <div className="stat-number">{stat.number}</div>
                  <div className="stat-label">{stat.label}</div>
                  <div className="stat-description">{stat.description}</div>
                  
                  <div className="stat-growth">
                    <ArrowUp size={16} />
                    <span>{stat.growth}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="stats-cta">
          <div className="cta-content">
            <h3>Join the Success Story</h3>
            <p>Become part of our growing community of successful funded traders</p>
            <button className="cta-btn">
              <span>Start Trading</span>
              <ArrowUp size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Stats;
