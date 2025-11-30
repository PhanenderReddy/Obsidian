import React from 'react';
import '../styles/Certificates.css';

const Certificates = () => {
  const certificates = [
    {
      id: 1,
      title: 'Trading Fundamentals',
      date: '2023-11-15',
      status: 'completed',
      score: '92%'
    },
    {
      id: 2,
      title: 'Technical Analysis Pro',
      date: '2023-10-28',
      status: 'completed',
      score: '88%'
    },
    {
      id: 3,
      title: 'Risk Management',
      date: 'In Progress',
      status: 'in-progress',
      progress: '65%'
    },
    {
      id: 4,
      title: 'Algorithmic Trading',
      date: 'Not Started',
      status: 'locked'
    }
  ];

  return (
    <div className="certificates-page">
      <div className="certificates-container">
        <div className="certificates-header">
          <h1>📜 My Certificates</h1>
          <p>Track your learning progress and showcase your achievements</p>
        </div>
        
        <div className="certificates-grid">
          {certificates.map(cert => (
            <div key={cert.id} className={`certificate-card ${cert.status}`}>
              <div className="certificate-icon">
                {cert.status === 'completed' ? '🏆' : cert.status === 'in-progress' ? '📚' : '🔒'}
              </div>
              <h3>{cert.title}</h3>
              
              {cert.status === 'completed' && (
                <div className="certificate-details">
                  <p><strong>Completed:</strong> {cert.date}</p>
                  <p><strong>Score:</strong> {cert.score}</p>
                  <button className="view-certificate">View Certificate</button>
                  <button className="download-certificate">Download PDF</button>
                </div>
              )}
              
              {cert.status === 'in-progress' && (
                <div className="certificate-details">
                  <div className="progress-container">
                    <div className="progress-bar">
                      <div className="progress" style={{ width: cert.progress }}></div>
                    </div>
                    <span>{cert.progress} Complete</span>
                  </div>
                  <button className="continue-learning">Continue Learning</button>
                </div>
              )}
              
              {cert.status === 'locked' && (
                <div className="certificate-details">
                  <p>Complete previous courses to unlock</p>
                  <button className="locked-btn" disabled>Locked</button>
                </div>
              )}
            </div>
          ))}
        </div>
        
        <div className="certificate-share">
          <h2>Share Your Achievements</h2>
          <p>Showcase your certificates on social media and professional networks</p>
          <div className="share-buttons">
            <button className="share-btn linkedin">Share on LinkedIn</button>
            <button className="share-btn twitter">Share on Twitter</button>
            <button className="share-btn download-all">Download All</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Certificates;
