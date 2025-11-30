import React from 'react';
import '../styles/Competitions.css';

const Competitions = () => {
  const competitions = [
    {
      id: 1,
      title: 'Weekly Trading Challenge',
      prize: '$5,000',
      participants: 245,
      endDate: '2023-12-31',
      status: 'active'
    },
    {
      id: 2,
      title: 'Monthly Master',
      prize: 'VIP Account',
      participants: 189,
      endDate: '2024-01-15',
      status: 'upcoming'
    },
    {
      id: 3,
      title: 'Risk Management Pro',
      prize: 'Mentorship',
      participants: 156,
      endDate: '2023-12-15',
      status: 'active'
    }
  ];

  return (
    <div className="competitions-page">
      <div className="competitions-container">
        <h1>🏆 Trading Competitions</h1>
        
        <div className="competitions-grid">
          {competitions.map(comp => (
            <div key={comp.id} className={`competition-card ${comp.status}`}>
              <div className="competition-header">
                <h3>{comp.title}</h3>
                <span className={`status-badge ${comp.status}`}>
                  {comp.status === 'active' ? 'Live Now' : 'Starting Soon'}
                </span>
              </div>
              <div className="competition-details">
                <p><strong>Prize:</strong> {comp.prize}</p>
                <p><strong>Participants:</strong> {comp.participants}</p>
                <p><strong>Ends:</strong> {comp.endDate}</p>
              </div>
              <button className="join-btn">
                {comp.status === 'active' ? 'Join Competition' : 'Notify Me'}
              </button>
            </div>
          ))}
        </div>
        
        <div className="your-competitions">
          <h2>Your Active Competitions</h2>
          <div className="no-active">
            <p>You're not in any competitions yet. Join one above to get started!</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Competitions;
