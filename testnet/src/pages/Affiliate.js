import React, { useState } from 'react';
import '../styles/Affiliate.css';

const Affiliate = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [copied, setCopied] = useState(false);
  
  const referralLink = 'https://tradingxam.com/ref/user123';
  
  const stats = {
    totalEarnings: 1250.50,
    totalReferrals: 42,
    activeTraders: 18,
    pendingPayout: 320.75
  };
  
  const referrals = [
    { id: 1, name: 'John Doe', joinDate: '2023-10-15', status: 'Active', earnings: 245.50 },
    { id: 2, name: 'Jane Smith', joinDate: '2023-10-20', status: 'Active', earnings: 180.25 },
    { id: 3, name: 'Mike Johnson', joinDate: '2023-11-01', status: 'Pending', earnings: 75.00 },
    { id: 4, name: 'Sarah Williams', joinDate: '2023-11-05', status: 'Active', earnings: 320.75 },
    { id: 5, name: 'David Brown', joinDate: '2023-11-10', status: 'Inactive', earnings: 0.00 },
  ];
  
  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="affiliate-page">
      <div className="affiliate-container">
        <div className="affiliate-header">
          <h1>👥 Affiliate Program</h1>
          <p>Earn up to 30% commission on every trade made by your referrals</p>
        </div>
        
        <div className="affiliate-tabs">
          <button 
            className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={`tab-btn ${activeTab === 'referrals' ? 'active' : ''}`}
            onClick={() => setActiveTab('referrals')}
          >
            My Referrals
          </button>
          <button 
            className={`tab-btn ${activeTab === 'materials' ? 'active' : ''}`}
            onClick={() => setActiveTab('materials')}
          >
            Marketing Materials
          </button>
          <button 
            className={`tab-btn ${activeTab === 'payouts' ? 'active' : ''}`}
            onClick={() => setActiveTab('payouts')}
          >
            Payouts
          </button>
        </div>
        
        {activeTab === 'dashboard' && (
          <div className="dashboard-tab">
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Earnings</h3>
                <p className="highlight">${stats.totalEarnings.toFixed(2)}</p>
                <p className="subtext">All time</p>
              </div>
              <div className="stat-card">
                <h3>Total Referrals</h3>
                <p className="highlight">{stats.totalReferrals}</p>
                <p className="subtext">Active: {stats.activeTraders}</p>
              </div>
              <div className="stat-card">
                <h3>Pending Payout</h3>
                <p className="highlight">${stats.pendingPayout.toFixed(2)}</p>
                <p className="subtext">Next payment: 15th</p>
              </div>
              <div className="stat-card">
                <h3>Commission Rate</h3>
                <p className="highlight">30%</p>
                <p className="subtext">of trading fees</p>
              </div>
            </div>
            
            <div className="referral-section">
              <h2>Your Referral Link</h2>
              <div className="referral-link-container">
                <input 
                  type="text" 
                  value={referralLink} 
                  readOnly 
                  className="referral-link"
                />
                <button 
                  className={`copy-btn ${copied ? 'copied' : ''}`}
                  onClick={copyToClipboard}
                >
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
              </div>
              
              <div className="share-options">
                <p>Share via:</p>
                <button className="share-option">
                  <i className="fab fa-facebook"></i> Facebook
                </button>
                <button className="share-option">
                  <i className="fab fa-twitter"></i> Twitter
                </button>
                <button className="share-option">
                  <i className="fab fa-telegram"></i> Telegram
                </button>
                <button className="share-option">
                  <i className="fas fa-envelope"></i> Email
                </button>
              </div>
            </div>
            
            <div className="quick-stats">
              <h2>Quick Stats</h2>
              <div className="stats-row">
                <div className="stat-item">
                  <span className="stat-value">15%</span>
                  <span className="stat-label">Conversion Rate</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">$42.50</span>
                  <span className="stat-label">Avg. Earning per Referral</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">3.2x</span>
                  <span className="stat-label">ROI for Referrers</span>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'referrals' && (
          <div className="referrals-tab">
            <div className="referrals-header">
              <h2>Your Referrals</h2>
              <div className="referral-stats">
                <span>Showing {referrals.length} of {stats.totalReferrals} referrals</span>
                <select className="filter-select">
                  <option>All Status</option>
                  <option>Active</option>
                  <option>Pending</option>
                  <option>Inactive</option>
                </select>
              </div>
            </div>
            
            <div className="referrals-table-container">
              <table className="referrals-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Join Date</th>
                    <th>Status</th>
                    <th>Earnings</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {referrals.map(referral => (
                    <tr key={referral.id}>
                      <td>{referral.name}</td>
                      <td>{referral.joinDate}</td>
                      <td>
                        <span className={`status-badge ${referral.status.toLowerCase()}`}>
                          {referral.status}
                        </span>
                      </td>
                      <td>${referral.earnings.toFixed(2)}</td>
                      <td>
                        <button className="action-btn">View</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="pagination">
              <button className="page-btn" disabled>Previous</button>
              <span className="page-info">Page 1 of 3</span>
              <button className="page-btn">Next</button>
            </div>
          </div>
        )}
        
        {activeTab === 'materials' && (
          <div className="materials-tab">
            <h2>Marketing Materials</h2>
            <p>Use these materials to promote TradingXam and earn more commissions.</p>
            
            <div className="materials-grid">
              <div className="material-card">
                <div className="material-icon">
                  <i className="fas fa-image"></i>
                </div>
                <h3>Banners</h3>
                <p>High-quality banners in multiple sizes for your website or blog.</p>
                <button className="download-btn">Download All Banners</button>
              </div>
              
              <div className="material-card">
                <div className="material-icon">
                  <i className="fas fa-file-alt"></i>
                </div>
                <h3>Email Templates</h3>
                <p>Professionally designed email templates to send to your network.</p>
                <button className="download-btn">Download Templates</button>
              </div>
              
              <div className="material-card">
                <div className="material-icon">
                  <i className="fas fa-video"></i>
                </div>
                <h3>Videos</h3>
                <p>Promotional videos to share on social media or your website.</p>
                <button className="download-btn">Download Videos</button>
              </div>
              
              <div className="material-card">
                <div className="material-icon">
                  <i className="fas fa-file-word"></i>
                </div>
                <h3>Guides</h3>
                <p>Comprehensive guides on how to maximize your affiliate earnings.</p>
                <button className="download-btn">Download Guides</button>
              </div>
            </div>
            
            <div className="marketing-tips">
              <h3>Marketing Tips</h3>
              <div className="tips-grid">
                <div className="tip-card">
                  <h4>Social Media</h4>
                  <p>Share your referral link on Twitter, Facebook, and LinkedIn with a personal message about your experience.</p>
                </div>
                <div className="tip-card">
                  <h4>Content Marketing</h4>
                  <p>Write blog posts or create videos about trading and include your referral link in the description.</p>
                </div>
                <div className="tip-card">
                  <h4>Email Marketing</h4>
                  <p>Send personalized emails to your network introducing them to TradingXam.</p>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'payouts' && (
          <div className="payouts-tab">
            <div className="payouts-header">
              <div>
                <h2>Payouts</h2>
                <p>Next payout: <strong>November 15, 2023</strong></p>
              </div>
              <button className="request-payout-btn">Request Payout</button>
            </div>
            
            <div className="payout-stats">
              <div className="stat-box">
                <h4>Available for Payout</h4>
                <p className="amount">${stats.pendingPayout.toFixed(2)}</p>
              </div>
              <div className="stat-box">
                <h4>Minimum Payout</h4>
                <p className="amount">$50.00</p>
              </div>
              <div className="stat-box">
                <h4>Next Payout</h4>
                <p className="amount">${(stats.pendingPayout * 0.7).toFixed(2)}</p>
                <p className="fee-note">After 30% fee</p>
              </div>
            </div>
            
            <div className="payout-methods">
              <h3>Payout Methods</h3>
              <div className="methods-grid">
                <div className={`method-card active`}>
                  <div className="method-icon">
                    <i className="fab fa-paypal"></i>
                  </div>
                  <div className="method-details">
                    <h4>PayPal</h4>
                    <p>user@example.com</p>
                    <span className="default-badge">Default</span>
                  </div>
                </div>
                
                <div className="method-card">
                  <div className="method-icon">
                    <i className="fas fa-university"></i>
                  </div>
                  <div className="method-details">
                    <h4>Bank Transfer</h4>
                    <p>******1234</p>
                    <button className="set-default-btn">Set as Default</button>
                  </div>
                </div>
                
                <div className="method-card add-method">
                  <div className="add-icon">+</div>
                  <p>Add Payment Method</p>
                </div>
              </div>
            </div>
            
            <div className="payout-history">
              <h3>Payout History</h3>
              <table className="payouts-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Reference</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>2023-10-15</td>
                    <td>$245.75</td>
                    <td>PayPal</td>
                    <td><span className="status-badge completed">Completed</span></td>
                    <td>PAY-123456</td>
                  </tr>
                  <tr>
                    <td>2023-09-15</td>
                    <td>$189.50</td>
                    <td>Bank Transfer</td>
                    <td><span className="status-badge completed">Completed</span></td>
                    <td>BANK-789012</td>
                  </tr>
                  <tr>
                    <td>2023-08-15</td>
                    <td>$156.25</td>
                    <td>PayPal</td>
                    <td><span className="status-badge completed">Completed</span></td>
                    <td>PAY-345678</td>
                  </tr>
                </tbody>
              </table>
              
              <div className="pagination">
                <button className="page-btn" disabled>Previous</button>
                <span className="page-info">Page 1 of 2</span>
                <button className="page-btn">Next</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Affiliate;
